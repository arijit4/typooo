import type { ErrorBehavior, KeyStats, SessionResult } from "@/core/types";
import { calcAccuracy, calcWpm, round1 } from "./metrics";

/**
 * Framework independent typing engine.
 * - Never reads the clock: callers pass timestamps (ms).
 * - Never touches the DOM, audio or storage.
 */

export interface EngineOptions {
  /**
   * continue: wrong keys are recorded and the caret moves on (can backspace)
   * block:    wrong keys are counted but the caret does not move
   * correct:  wrong keys are recorded, but typing is locked until backspace
   */
  errorBehavior: ErrorBehavior;
  /** After a correctly typed newline, fill the following indentation automatically. */
  autoIndent: boolean;
}

export const DEFAULT_ENGINE_OPTIONS: EngineOptions = { errorBehavior: "continue", autoIndent: false };

export type InputOutcome = "correct" | "incorrect" | "blocked" | "ignored" | "finished";
export type CharStatus = "pending" | "correct" | "incorrect";
export type EngineStatus = "idle" | "running" | "finished";

export interface Metrics {
  elapsedMs: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  /** wrong keystrokes, including ones later corrected */
  errors: number;
  /** wrong characters still present in the text */
  uncorrected: number;
  correctChars: number;
  typedChars: number;
  keystrokes: number;
  progress: number;
}

interface KeyEvent {
  t: number;
  correct: boolean;
}

const isWs = (c: string) => c === " " || c === "\t";

export class TypingSession {
  target: string;
  readonly options: EngineOptions;

  private typed: string[] = [];
  private auto = new Set<number>();
  private wrong = 0;
  private events: KeyEvent[] = [];
  private keystrokes = 0;
  private correctKeystrokes = 0;
  private errors = 0;
  private startAt: number | null = null;
  private endAt: number | null = null;
  private lastKeyAt: number | null = null;
  private keyStats: KeyStats = {};

  constructor(target: string, options: Partial<EngineOptions> = {}) {
    this.target = target;
    this.options = { ...DEFAULT_ENGINE_OPTIONS, ...options };
  }

  // ---- state -------------------------------------------------------------

  get position(): number {
    return this.typed.length;
  }
  get length(): number {
    return this.target.length;
  }
  get status(): EngineStatus {
    if (this.endAt !== null) return "finished";
    return this.startAt === null ? "idle" : "running";
  }
  get nextChar(): string | null {
    return this.position < this.length ? this.target[this.position] : null;
  }
  appendTarget(text: string): void {
    if (this.endAt === null && text) this.target += text;
  }
  get hasUncorrectedError(): boolean {
    return this.wrong > 0;
  }
  get startedAt(): number | null {
    return this.startAt;
  }
  typedAt(i: number): string | undefined {
    return this.typed[i];
  }
  statusAt(i: number): CharStatus {
    if (i >= this.typed.length) return "pending";
    return this.typed[i] === this.target[i] ? "correct" : "incorrect";
  }

  // ---- input -------------------------------------------------------------

  input(rawChar: string, t: number): InputOutcome {
    const ch = rawChar === "\r" ? "\n" : rawChar;
    if (this.endAt !== null) return "ignored";
    if (ch.length !== 1) return "ignored";
    const pos = this.typed.length;
    if (pos >= this.target.length) return "ignored";
    if (this.options.errorBehavior === "correct" && this.wrong > 0) return "blocked";

    if (this.startAt === null) this.startAt = t;

    const expected = this.target[pos];
    const ok = ch === expected;
    this.keystrokes++;
    this.events.push({ t, correct: ok });
    this.recordKey(expected, ok, t);
    this.lastKeyAt = t;

    if (ok) {
      this.correctKeystrokes++;
      this.typed.push(ch);
      if (expected === "\n" && this.options.autoIndent) this.fillWhitespace(false);
    } else {
      this.errors++;
      if (this.options.errorBehavior === "block") return "incorrect";
      this.typed.push(ch);
      this.wrong++;
    }

    if (this.isComplete()) {
      this.endAt = t;
      return "finished";
    }
    return ok ? "correct" : "incorrect";
  }

  backspace(t: number): boolean {
    if (this.endAt !== null || this.typed.length === 0) return false;
    let wasAuto: boolean;
    do {
      const i = this.typed.length - 1;
      wasAuto = this.auto.has(i);
      this.auto.delete(i);
      const c = this.typed.pop();
      if (c !== this.target[i]) this.wrong--;
    } while (wasAuto && this.typed.length > 0 && this.auto.has(this.typed.length - 1));
    this.lastKeyAt = t;
    return true;
  }

  /** Tab key: fills a run of indentation at the caret in one press. */
  indent(t: number): boolean {
    if (this.endAt !== null) return false;
    if (this.options.errorBehavior === "correct" && this.wrong > 0) return false;
    const c = this.nextChar;
    if (c === null || !isWs(c)) return false;
    this.fillWhitespace(true);
    this.lastKeyAt = t;
    if (this.isComplete()) this.endAt = t;
    return true;
  }

  finish(t: number): boolean {
    if (this.endAt !== null || this.startAt === null) return false;
    this.endAt = Math.max(t, this.startAt);
    return true;
  }

  reset(): void {
    this.typed = [];
    this.auto.clear();
    this.wrong = 0;
    this.events = [];
    this.keystrokes = 0;
    this.correctKeystrokes = 0;
    this.errors = 0;
    this.startAt = null;
    this.endAt = null;
    this.lastKeyAt = null;
    this.keyStats = {};
  }

  // ---- metrics -----------------------------------------------------------

  metrics(now: number): Metrics {
    const elapsedMs = this.startAt === null ? 0 : Math.max(0, (this.endAt ?? now) - this.startAt);
    let correctChars = 0;
    for (let i = 0; i < this.typed.length; i++) {
      if (this.typed[i] === this.target[i] && !this.auto.has(i)) correctChars++;
    }
    const typedChars = this.typed.length - this.auto.size;
    return {
      elapsedMs,
      wpm: round1(calcWpm(correctChars, elapsedMs)),
      rawWpm: round1(calcWpm(this.keystrokes, elapsedMs)),
      accuracy: round1(calcAccuracy(this.correctKeystrokes, this.keystrokes)),
      errors: this.errors,
      uncorrected: this.wrong,
      correctChars,
      typedChars,
      keystrokes: this.keystrokes,
      progress: this.target.length === 0 ? 1 : this.typed.length / this.target.length,
    };
  }

  /** Final result. Only meaningful once `status === "finished"`. */
  result(): SessionResult {
    const end = this.endAt ?? this.lastKeyAt ?? this.startAt ?? 0;
    const m = this.metrics(end);
    const start = this.startAt ?? end;
    const secs = Math.max(1, Math.ceil(m.elapsedMs / 1000));
    const series: number[] = [];
    const errorSeries: number[] = new Array(secs).fill(0);
    let idx = 0;
    let correctSoFar = 0;
    for (let s = 1; s <= secs; s++) {
      const limit = s === secs ? Infinity : s * 1000;
      while (idx < this.events.length && this.events[idx].t - start <= limit) {
        const ev = this.events[idx++];
        if (ev.correct) correctSoFar++;
        else errorSeries[Math.min(secs - 1, Math.floor((ev.t - start) / 1000))]++;
      }
      const elapsed = s === secs ? Math.max(m.elapsedMs, 1) : s * 1000;
      series.push(round1(calcWpm(correctSoFar, elapsed)));
    }
    return {
      id: `${start}-${Math.floor(Math.random() * 1e6).toString(36)}`,
      at: end,
      durationMs: m.elapsedMs,
      wpm: m.wpm,
      rawWpm: m.rawWpm,
      accuracy: m.accuracy,
      errors: m.errors,
      uncorrected: m.uncorrected,
      chars: m.typedChars,
      keystrokes: m.keystrokes,
      series,
      errorSeries,
      keyStats: this.keyStats,
    };
  }

  // ---- internals ---------------------------------------------------------

  private isComplete(): boolean {
    if (this.typed.length < this.target.length) return false;
    return this.options.errorBehavior === "continue" || this.wrong === 0;
  }

  private fillWhitespace(_fromTab: boolean): void {
    while (this.typed.length < this.target.length && isWs(this.target[this.typed.length])) {
      const i = this.typed.length;
      this.typed.push(this.target[i]);
      this.auto.add(i);
    }
  }

  private recordKey(expected: string, ok: boolean, t: number): void {
    const s = (this.keyStats[expected] ??= { hits: 0, misses: 0, ms: 0, timed: 0 });
    if (ok) {
      s.hits++;
      if (this.lastKeyAt !== null && t - this.lastKeyAt < 3000) {
        s.ms += t - this.lastKeyAt;
        s.timed++;
      }
    } else {
      s.misses++;
    }
  }
}
