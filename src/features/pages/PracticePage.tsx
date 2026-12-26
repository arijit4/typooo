import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { newSeed } from "@/core/rng";
import type { ContentType, SessionResult } from "@/core/types";
import { Icon, type IconName } from "@/app/icons";
import { useStore } from "@/app/store";
import { Button, Card, Segmented } from "@/app/ui";
import { generateText } from "@/modules/content";
import { TypingArena } from "../arena/TypingArena";
import { buildPracticeRequest, practiceCharset } from "./practiceRequest";

const TIME_PRESETS = [10, 25, 50, 100];
const CONTENT: { value: ContentType; label: string; icon: IconName }[] = [
  { value: "time", label: "Time", icon: "clock" },
  { value: "words", label: "Words", icon: "type" },
  { value: "quote", label: "Quote", icon: "quote" },
  { value: "zen", label: "Zen", icon: "mountain" },
  { value: "custom", label: "Custom", icon: "edit" },
];

function AnimatedGroup({ visible, className = "", children }: { visible: boolean; className?: string; children: ReactNode }) {
  const [mounted, setMounted] = useState(visible);
  const [shown, setShown] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      const id = window.setTimeout(() => setShown(true), 16);
      return () => window.clearTimeout(id);
    }
    setShown(false);
    const id = window.setTimeout(() => setMounted(false), 180);
    return () => window.clearTimeout(id);
  }, [visible]);

  if (!mounted) return null;
  return (
    <div
      aria-hidden={!visible}
      inert={!visible}
      className={`${className} transition-[opacity,transform] duration-200 ease-out ${
        shown && visible ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"
      }`}
    >
      {children}
    </div>
  );
}

function parseDuration(value: string): number | null {
  const input = value.trim().toLowerCase().replace(/\s+/g, "");
  if (input === "0") return 0;
  if (/^\d+$/.test(input)) {
    const seconds = Number(input);
    return seconds <= 86_400 ? seconds : null;
  }
  const match = /^(?:(\d+)h)?(?:(\d+)m)?$/.exec(input);
  if (!match || (!match[1] && !match[2])) return null;
  const seconds = Number(match[1] || 0) * 3600 + Number(match[2] || 0) * 60;
  return seconds > 0 && seconds <= 86_400 ? seconds : null;
}

function durationInput(seconds: number): string {
  if (seconds === 0) return "0";
  if (seconds >= 60 && seconds % 60 === 0) {
    const hours = Math.floor(seconds / 3600);
    const minutes = (seconds % 3600) / 60;
    return `${hours ? `${hours}h` : ""}${minutes ? `${minutes}m` : ""}`;
  }
  return String(seconds);
}

function durationLabel(seconds: number): string {
  if (seconds === 0) return "Infinite test";
  if (seconds < 60) return `${seconds} second${seconds === 1 ? "" : "s"}`;
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  const parts = [];
  if (hours) parts.push(`${hours} hour${hours === 1 ? "" : "s"}`);
  if (minutes) parts.push(`${minutes} minute${minutes === 1 ? "" : "s"}`);
  if (remainingSeconds) parts.push(`${remainingSeconds} second${remainingSeconds === 1 ? "" : "s"}`);
  return parts.join(" ");
}

function TimeLimitDialog({ seconds, onApply, onClose }: { seconds: number; onApply: (value: number) => void; onClose: () => void }) {
  const [value, setValue] = useState(() => durationInput(seconds));
  const inputRef = useRef<HTMLInputElement>(null);
  const parsed = parseDuration(value);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="duration-title"
        aria-describedby="duration-help"
        onSubmit={(event) => {
          event.preventDefault();
          if (parsed !== null) onApply(parsed);
        }}
        className="w-full max-w-xl rounded-3xl border-4 border-border bg-surface p-6 shadow-2xl sm:p-8"
      >
        <h2 id="duration-title" className="text-2xl font-medium text-muted">
          Test Duration
        </h2>
        <p className="mt-4 text-sm text-muted" aria-live="polite">
          {parsed === null ? "Enter a valid duration" : durationLabel(parsed)}
        </p>
        <input
          ref={inputRef}
          aria-label="Test duration"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-invalid={parsed === null}
          className="mt-3 h-12 w-full rounded-xl border-2 border-border bg-bg px-3 font-mono text-lg text-fg focus:border-accent focus:outline-none"
        />
        <div id="duration-help" className="mt-4 space-y-3 font-mono text-sm leading-relaxed text-muted">
          <p>You can enter seconds, or use &quot;h&quot; for hours and &quot;m&quot; for minutes, for example &quot;1h30m&quot;.</p>
          <p>
            Enter 0 for an infinite test. Press <kbd className="rounded bg-surface-2 px-1.5 py-0.5">Esc</kbd> or{" "}
            <kbd className="rounded bg-surface-2 px-1.5 py-0.5">Ctrl/Cmd + Shift + P</kbd> to bail out.
          </p>
        </div>
        {parsed === null && (
          <p role="alert" className="mt-3 text-sm text-error">
            Use seconds, minutes, or hours; the maximum duration is 24 hours.
          </p>
        )}
        <button
          type="submit"
          disabled={parsed === null}
          className="mt-5 h-11 w-full rounded-xl bg-surface-2 font-medium text-fg transition hover:bg-border disabled:cursor-not-allowed disabled:opacity-50"
        >
          apply
        </button>
      </form>
    </div>
  );
}

function CustomEditor({ initial, onSave, onCancel }: { initial: string; onSave: (t: string) => void; onCancel?: () => void }) {
  const [text, setText] = useState(initial);
  return (
    <Card className="space-y-3">
      <label htmlFor="custom-text" className="block text-sm font-medium">
        Custom text
      </label>
      <textarea
        id="custom-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={7}
        spellCheck={false}
        placeholder="Paste any text or code. Indentation and symbols are preserved; smart quotes are converted to plain ones."
        className="w-full rounded-xl border border-border bg-bg p-3 font-mono text-sm leading-relaxed text-fg"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="primary" icon="play" disabled={!text.trim()} onClick={() => onSave(text)}>
          Practice this text
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <span className="ml-auto text-xs text-muted">{text.length} characters</span>
      </div>
    </Card>
  );
}

export function PracticePage() {
  const { data, settings, updateSettings, recordSession } = useStore();
  const [seed, setSeed] = useState(newSeed);
  const [typing, setTyping] = useState(false);
  const [editing, setEditing] = useState(false);
  const [durationDialogOpen, setDurationDialogOpen] = useState(false);

  const { contentType, wordCount, punctuation, numbers, customText, timeLimitSeconds } = settings;
  const charset = practiceCharset(data.levels);
  const text = useMemo(
    () => generateText(buildPracticeRequest(settings, seed, charset)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [contentType, wordCount, punctuation, numbers, customText, seed, charset],
  );
  const needsCustom = contentType === "custom" && (!customText.trim() || editing);
  const isTimed = contentType === "time";
  const customDurationSelected = !TIME_PRESETS.includes(timeLimitSeconds);
  const modifiersEnabled = contentType === "time" || contentType === "words";

  const onComplete = (r: SessionResult) => {
    recordSession(r, { kind: "practice", content: contentType }, contentType);
  };

  return (
    <div className={`practice-page flex h-full min-h-0 flex-col ${typing ? "typing-active" : ""}`}>
      <div className="chrome mb-3 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <AnimatedGroup visible={modifiersEnabled} className="shrink-0 lg:col-start-1">
            <div role="group" aria-label="Text modifiers" className="inline-flex gap-1 rounded-xl border border-border bg-surface-2 p-1">
              <button
                type="button"
                aria-label="Punctuation"
                aria-pressed={punctuation}
                onClick={() => updateSettings({ punctuation: !punctuation })}
                className={`inline-flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-medium transition ${
                  punctuation ? "bg-surface text-accent shadow-sm" : "text-muted hover:text-fg"
                }`}
              >
                <span aria-hidden="true">@</span> punctuation
              </button>
              <button
                type="button"
                aria-label="Numbers"
                aria-pressed={numbers}
                onClick={() => updateSettings({ numbers: !numbers })}
                className={`inline-flex h-8 items-center gap-2 rounded-lg px-3 text-sm font-medium transition ${
                  numbers ? "bg-surface text-accent shadow-sm" : "text-muted hover:text-fg"
                }`}
              >
                <span aria-hidden="true">#</span> numbers
              </button>
            </div>
          </AnimatedGroup>

          <div className="lg:col-start-3 lg:justify-self-end">
            <Segmented
              label="Practice mode"
              size="sm"
              value={contentType}
              options={CONTENT}
              onChange={(v) => {
                updateSettings({ contentType: v });
                setEditing(false);
                setSeed(newSeed());
              }}
            />
          </div>

          <AnimatedGroup visible={isTimed} className="shrink-0 lg:col-start-2 lg:row-start-1 lg:justify-self-center">
            <div role="group" aria-label="Time limit" className="inline-flex gap-1 rounded-xl border border-border bg-surface-2 p-1">
              {TIME_PRESETS.map((seconds) => {
                const selected = timeLimitSeconds === seconds;
                return (
                  <button
                    key={seconds}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateSettings({ timeLimitSeconds: seconds })}
                    className={`h-8 min-w-9 rounded-lg px-2.5 text-sm font-medium transition ${
                      selected ? "bg-surface text-accent shadow-sm" : "text-muted hover:text-fg"
                    }`}
                  >
                    {seconds}
                  </button>
                );
              })}
              <button
                type="button"
                aria-label="Custom time limit"
                aria-pressed={customDurationSelected}
                onClick={() => setDurationDialogOpen(true)}
                className={`grid h-8 w-9 place-items-center rounded-lg transition ${
                  customDurationSelected ? "bg-surface text-accent shadow-sm" : "text-muted hover:bg-surface hover:text-fg"
                }`}
              >
                <Icon name="wrench" size={16} />
              </button>
            </div>
          </AnimatedGroup>
        </div>

        <div className="mt-2 flex items-center justify-end gap-1">
          <Button
            size="sm"
            variant="ghost"
            icon="hand"
            aria-pressed={settings.showHands}
            className={settings.showHands ? "!bg-accent/12 !text-accent" : ""}
            onClick={() => updateSettings({ showHands: !settings.showHands })}
          >
            Hands
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon="keyboard"
            aria-pressed={settings.showKeyboard}
            className={settings.showKeyboard ? "!bg-accent/12 !text-accent" : ""}
            onClick={() => updateSettings({ showKeyboard: !settings.showKeyboard })}
          >
            Keyboard
          </Button>
          {contentType === "custom" && !needsCustom && (
            <Button size="sm" variant="ghost" icon="edit" onClick={() => setEditing(true)}>
              Edit text
            </Button>
          )}
          <Button size="sm" variant="ghost" icon="restart" onClick={() => setSeed(newSeed())} title="New text (Esc)">
            New text
          </Button>
        </div>
      </div>

      {needsCustom ? (
        <CustomEditor
          initial={customText}
          onSave={(t) => {
            updateSettings({ customText: t });
            setEditing(false);
            setSeed(newSeed());
          }}
          onCancel={customText.trim() ? () => setEditing(false) : undefined}
        />
      ) : (
        <TypingArena
          key={`${seed}-${contentType}-${timeLimitSeconds}`}
          text={text}
          timeLimitSeconds={isTimed ? timeLimitSeconds : undefined}
          onExtend={isTimed ? () => generateText(buildPracticeRequest(settings, newSeed())) : undefined}
          compact
          onComplete={onComplete}
          onNew={() => setSeed(newSeed())}
          onTypingChange={setTyping}
        />
      )}
      {!needsCustom && !typing && (
        <p className="chrome mt-2 flex items-center gap-2 text-xs text-muted">
          <Icon name="info" size={14} />
          {isTimed ? "The timer starts when you begin typing." : "Start typing to begin; the session ends when the text is complete."}
        </p>
      )}
      {durationDialogOpen && (
        <TimeLimitDialog
          seconds={timeLimitSeconds}
          onApply={(seconds) => {
            updateSettings({ timeLimitSeconds: seconds });
            setDurationDialogOpen(false);
          }}
          onClose={() => setDurationDialogOpen(false)}
        />
      )}
    </div>
  );
}
