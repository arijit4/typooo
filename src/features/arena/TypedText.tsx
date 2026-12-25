import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CaretStyle } from "@/core/types";
import { Icon } from "@/app/icons";
import type { TypingSession } from "@/modules/engine";

interface Props {
  session: TypingSession;
  /** changes on every engine update so React re-reads the session */
  tick: number;
  caretStyle: CaretStyle;
  smooth: boolean;
  lines: number;
  /** index of a character to flash (blocked wrong key) */
  flashAt?: number | null;
}

/** Presentational renderer for the engine state: per-character status plus a measured caret. */
export function TypedText({ session, tick, caretStyle, smooth, lines, flashAt }: Props) {
  const viewRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const spans = useRef<(HTMLSpanElement | null)[]>([]);
  const measured = useRef(false);
  const [layoutTick, setLayoutTick] = useState(0);

  const target = session.target;
  const n = target.length;
  const pos = session.position;
  const running = session.status === "running";

  useEffect(() => {
    const bump = () => setLayoutTick((t) => t + 1);
    window.addEventListener("resize", bump);
    void document.fonts?.ready.then(bump);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(bump) : null;
    if (innerRef.current) ro?.observe(innerRef.current);
    return () => {
      window.removeEventListener("resize", bump);
      ro?.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const caret = caretRef.current;
    const view = viewRef.current;
    const inner = innerRef.current;
    if (!caret || !view || !inner || n === 0) return;
    const atEnd = pos >= n;
    const el = spans.current[atEnd ? n - 1 : pos];
    if (!el) return;
    const h = el.offsetHeight;
    const charW = el.offsetWidth || h * 0.6;
    const x = atEnd ? el.offsetLeft + charW : el.offsetLeft;
    const y = el.offsetTop;
    const isLine = caretStyle === "line";
    caret.style.width = `${isLine ? 2 : Math.max(8, charW)}px`;
    caret.style.height = `${isLine ? h * 0.92 : h}px`;
    caret.style.transform = `translate(${isLine ? x - 1 : x}px, ${y + (isLine ? h * 0.04 : 0)}px)`;
    caret.classList.toggle("smooth", smooth && measured.current);
    measured.current = true;

    const lineH = parseFloat(getComputedStyle(inner).lineHeight) || h * 1.4;
    const lineIndex = Math.floor((y + h / 2) / lineH);
    view.scrollTop = Math.max(0, (lineIndex - 1) * lineH);
  }, [pos, n, tick, layoutTick, caretStyle, smooth]);

  const chars = [...target];
  return (
    <div ref={viewRef} className="tt-viewport" style={{ height: `calc(var(--typing-size) * 1.75 * ${lines})` }}>
      <div ref={innerRef} className="tt" aria-hidden="true">
        {chars.map((c, i) => {
          const st = session.statusAt(i);
          const cls = `tt-c ${st === "correct" ? "ok" : st === "incorrect" ? "bad" : ""} ${flashAt === i ? "flash" : ""}`;
          return (
            <span
              key={i}
              ref={(el) => {
                spans.current[i] = el;
              }}
              className={cls}
            >
              {c === "\n" ? (
                <>
                  <Icon name="enter" size={16} className="tt-nl" />
                  {"\n"}
                </>
              ) : (
                c
              )}
            </span>
          );
        })}
        <div ref={caretRef} className={`tt-caret ${caretStyle} ${running ? "" : "idle"}`} />
      </div>
    </div>
  );
}
