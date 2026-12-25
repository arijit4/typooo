import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import type { Outcome, SessionResult, Targets } from "@/core/types";
import { Icon } from "@/app/icons";
import { useStore } from "@/app/store";
import { Button } from "@/app/ui";
import { TypingSession, type InputOutcome } from "@/modules/engine";
import { FingerGuide } from "@/modules/fingerGuide/FingerGuide";
import { sound } from "@/modules/sound";
import { Summary } from "./Summary";
import { TypedText } from "./TypedText";

export interface ArenaActionsCtx {
  result: SessionResult;
  outcome: Outcome | null;
  repeat: () => void;
  restart: () => void;
}

interface Props {
  text: string;
  isCode?: boolean;
  targets?: Targets;
  timeLimitSeconds?: number;
  onExtend?: () => string;
  /** Called once when the text is fully typed. May return an outcome shown in the summary. */
  onComplete: (result: SessionResult) => Outcome | void;
  /** Esc and "new text": ask the parent for fresh text. */
  onNew: () => void;
  actions?: (ctx: ArenaActionsCtx) => ReactNode;
  compact?: boolean;
  /** true while the user is actively typing, used to fade surrounding chrome */
  onTypingChange?: (typing: boolean) => void;
}

const isFormField = (el: EventTarget | null) => {
  const t = el as HTMLElement | null;
  return !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable);
};

export function TypingArena({
  text,
  isCode = false,
  targets,
  timeLimitSeconds,
  onExtend,
  onComplete,
  onNew,
  actions,
  compact = false,
  onTypingChange,
}: Props) {
  const { settings } = useStore();
  const [tick, bump] = useReducer((n: number) => n + 1, 0);
  const [result, setResult] = useState<SessionResult | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [flashAt, setFlashAt] = useState<number | null>(null);

  const session = useMemo(
    () => new TypingSession(text, { errorBehavior: settings.errorBehavior, autoIndent: isCode && settings.autoIndent }),
    [text, isCode, settings.errorBehavior, settings.autoIndent],
  );

  // keep latest values for the long-lived window listeners
  const live = useRef({ session, result, onComplete, onNew, onTypingChange, isCode, timeLimitSeconds, onExtend });
  live.current = { session, result, onComplete, onNew, onTypingChange, isCode, timeLimitSeconds, onExtend };
  const typingFlag = useRef(false);

  const setTyping = useCallback((v: boolean) => {
    if (typingFlag.current === v) return;
    typingFlag.current = v;
    live.current.onTypingChange?.(v);
  }, []);

  // reset local state when a new session object appears
  useEffect(() => {
    setResult(null);
    setOutcome(null);
    setFlashAt(null);
    setTyping(false);
  }, [session, setTyping]);

  useEffect(() => () => live.current.onTypingChange?.(false), []);

  const repeat = useCallback(() => {
    session.reset();
    setResult(null);
    setOutcome(null);
    setTyping(false);
    bump();
  }, [session, setTyping]);

  const finishIfDone = useCallback(
    (res: InputOutcome | "indent" | "timeout") => {
      const { session: s, onComplete: done } = live.current;
      if (s.status !== "finished" || (res !== "finished" && res !== "indent" && res !== "timeout")) return;
      const r = s.result();
      setResult(r);
      setTyping(false);
      const o = done(r);
      setOutcome(o ?? null);
    },
    [setTyping],
  );

  const bailOut = useCallback(() => {
    if (session.finish(performance.now())) finishIfDone("timeout");
  }, [session, finishIfDone]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const { session: s, result: finished, onNew: newText, isCode: code, timeLimitSeconds: limit, onExtend: extendText } = live.current;
      if (isFormField(e.target) || document.querySelector('[role="alertdialog"]')) return;
      if (e.key === "Escape") {
        e.preventDefault();
        if (limit === 0 && !finished) {
          if (s.status === "running") bailOut();
          else newText();
        } else {
          newText();
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "p") {
        if (limit === 0 && !finished) {
          e.preventDefault();
          bailOut();
        }
        return;
      }
      if (e.ctrlKey || e.metaKey || (e.altKey && !e.getModifierState("AltGraph"))) return;
      if (finished) return;
      const el = e.target instanceof HTMLElement ? e.target : null;
      const onControl = !!el && (el.tagName === "BUTTON" || el.tagName === "A" || el.getAttribute("role") === "switch");
      const now = performance.now();

      if (e.key === "Tab") {
        if (!code || e.shiftKey || onControl) return;
        e.preventDefault();
        if (s.indent(now)) {
          sound.unlock();
          sound.play("key");
          setTyping(true);
          bump();
          finishIfDone("indent");
        }
        return;
      }
      if (e.key === "Backspace") {
        e.preventDefault();
        sound.unlock();
        if (s.backspace(now)) sound.play("back");
        bump();
        return;
      }
      let ch: string | null = null;
      if (e.key === "Enter") ch = onControl ? null : "\n";
      else if (e.key === " ") ch = onControl ? null : " ";
      else if (e.key.length === 1) ch = e.key;
      if (ch === null) return;
      e.preventDefault();
      if (onControl && el) el.blur();

      sound.unlock();
      if (limit !== undefined && s.length - s.position < 200) {
        const moreText = extendText?.();
        if (moreText) s.appendTarget(` ${moreText}`);
      }
      const pos = s.position;
      const res = s.input(ch, now);
      if (res === "ignored") return;
      sound.play(res === "incorrect" || res === "blocked" ? "error" : ch === " " ? "space" : ch === "\n" ? "enter" : "key");
      if (res === "incorrect" && s.options.errorBehavior === "block") {
        setFlashAt(pos);
        window.setTimeout(() => setFlashAt(null), 200);
      }
      setTyping(true);
      bump();
      finishIfDone(res);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (isFormField(e.target) || live.current.result) return;
      if (e.key.length === 1 || e.key === "Enter") sound.play("up");
    };
    let lastX = -1;
    const onMouseMove = (e: MouseEvent) => {
      if (Math.abs(e.clientX - lastX) > 6 || lastX < 0) setTyping(false);
      lastX = e.clientX;
    };
    // mouse-initiated button clicks should not keep focus (so Space keeps typing)
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.detail > 0 && el?.closest("button, select") && !el.closest("[data-keep-focus]")) {
        window.setTimeout(() => {
          const a = document.activeElement as HTMLElement | null;
          if (a && a.tagName === "BUTTON") a.blur();
        }, 0);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("click", onClick);
    };
  }, [bailOut, finishIfDone, setTyping]);

  // Refresh live stats and finish timed sessions at their limit.
  const running = session.status === "running";
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const now = performance.now();
      if (timeLimitSeconds !== undefined && timeLimitSeconds > 0 && session.metrics(now).elapsedMs >= timeLimitSeconds * 1000) {
        if (session.finish(now)) finishIfDone("timeout");
      } else {
        bump();
      }
    }, 200);
    return () => window.clearInterval(id);
  }, [running, session, timeLimitSeconds, finishIfDone]);

  const m = session.metrics(performance.now());
  const lines = isCode ? Math.min(10, Math.max(3, text.split("\n").length)) : 3;
  const showLive = settings.liveStats && running && m.elapsedMs > 1500;
  const remainingSeconds = timeLimitSeconds === undefined ? null : timeLimitSeconds === 0 ? "∞" : Math.max(0, Math.ceil(timeLimitSeconds - m.elapsedMs / 1000));

  return (
    <div className={compact ? "flex min-h-0 flex-1 flex-col gap-3" : "space-y-6"}>
      {result ? (
        <Summary
          result={result}
          outcome={outcome}
          actions={
            actions ? (
              actions({ result, outcome, repeat, restart: onNew })
            ) : (
              <>
                <Button variant="primary" icon="arrowRight" onClick={onNew} autoFocus data-keep-focus>
                  Next text
                </Button>
                <Button icon="restart" onClick={repeat}>
                  Repeat
                </Button>
              </>
            )
          }
        />
      ) : (
        <>
          <div className={compact ? "shrink-0 rounded-2xl border border-border bg-surface px-4 py-3 sm:px-6 sm:py-4" : "rounded-2xl border border-border bg-surface px-5 py-6 sm:px-8 sm:py-8"}>
            <div className={compact ? "mb-2 flex h-6 items-center justify-between text-sm text-muted" : "mb-3 flex h-6 items-center justify-between text-sm text-muted"} aria-live="off">
              <div className="flex items-center gap-5 tabular-nums">
                {showLive ? (
                  <>
                    <span>
                      <span className="text-xl font-semibold text-accent">{Math.round(m.wpm)}</span> wpm
                    </span>
                    <span>
                      <span className="text-xl font-semibold text-fg">{Math.round(m.accuracy)}</span>% acc
                    </span>
                    <span>
                      <span className={`text-xl font-semibold ${m.errors ? "text-error" : "text-fg"}`}>{m.errors}</span> errors
                    </span>
                  </>
                ) : (
                  <span>{running ? "Keep going" : "Start typing to begin"}</span>
                )}
              </div>
              {remainingSeconds === null ? (
                <div className="tabular-nums">
                  {Math.min(session.position, session.length)}/{session.length}
                </div>
              ) : (
                <div className="tabular-nums" aria-label={remainingSeconds === "∞" ? "Infinite test" : "Time remaining"}>
                  {remainingSeconds === "∞" ? remainingSeconds : `${remainingSeconds}s`}
                </div>
              )}
            </div>

            <div role="textbox" aria-readonly="true" aria-label="Typing text. Start typing to begin." tabIndex={0}>
              <TypedText
                session={session}
                tick={tick}
                caretStyle={settings.caretStyle}
                smooth={settings.smoothCaret}
                lines={lines}
                flashAt={flashAt}
              />
            </div>

            <div className="chrome mt-4 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5">
                <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono">Esc</kbd>{" "}
                {timeLimitSeconds === 0 ? "bail out" : "new text"}
              </span>
              {timeLimitSeconds === 0 && running && (
                <Button size="sm" variant="ghost" icon="flag" onClick={bailOut}>
                  Bail Out
                </Button>
              )}
              {isCode && settings.autoIndent && (
                <span className="inline-flex items-center gap-1.5">
                  <Icon name="info" size={14} /> Indentation is filled in after Enter
                </span>
              )}
              {isCode && (
                <span className="inline-flex items-center gap-1.5">
                  <kbd className="rounded border border-border bg-surface-2 px-1.5 py-0.5 font-mono">Tab</kbd> fills indentation
                </span>
              )}
              {targets && (
                <span className="ml-auto inline-flex items-center gap-1.5">
                  <Icon name="target" size={14} /> Goal {targets.wpm} WPM, {targets.accuracy}% accuracy
                </span>
              )}
            </div>
          </div>

          <FingerGuide
            nextChar={session.nextChar}
            layoutId={settings.keyboardLayout}
            showHands={settings.showHands}
            showKeyboard={settings.showKeyboard}
            compact={compact}
          />
        </>
      )}
    </div>
  );
}
