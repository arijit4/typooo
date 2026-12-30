/** Shared data models. No React / DOM dependencies. */

export type ContentType = "time" | "words" | "quote" | "zen" | "custom";
export type CodeLang = "javascript" | "python" | "cpp";
export type ErrorBehavior = "continue" | "block" | "correct";
export type CaretStyle = "line" | "block" | "underline" | "outline";

export interface Settings {
  // appearance
  theme: string;
  font: string;
  fontSize: number;
  caretStyle: CaretStyle;
  smoothCaret: boolean;
  // practice
  contentType: ContentType;
  codeLanguage: CodeLang;
  wordCount: number;
  timeLimitSeconds: number;
  errorBehavior: ErrorBehavior;
  autoIndent: boolean;
  punctuation: boolean;
  numbers: boolean;
  liveStats: boolean;
  customText: string;
  // guidance
  showHands: boolean;
  showKeyboard: boolean;
  keyboardLayout: string;
  // sound
  soundEnabled: boolean;
  soundPack: string;
  volume: number;
  // progress
  dailyGoalMinutes: number;
}

export type TextKind =
  | "drill"
  | "words"
  | "sentences"
  | "quote"
  | "paragraph"
  | "numbers"
  | "code"
  | "weak"
  | "phrases"
  | "custom";

/** Everything needed to generate practice text deterministically. */
export interface TextRequest {
  kind: TextKind;
  seed?: number;
  count?: number;
  wordLen?: [number, number];
  /** lowercase letters (and symbols for drills) the text may use */
  charset?: string;
  /** keys to emphasise in drills */
  focus?: string;
  /** minimum occurrences of focus keys required in a generated word */
  focusMin?: number;
  extraWords?: string[];
  capitals?: number;
  digits?: number;
  punctuation?: number;
  punctuationChars?: string;
  lang?: CodeLang;
  keys?: string;
  text?: string;
  /** candidate phrases for the "phrases" kind */
  pool?: string[];
  /** words must start with one of these lowercase letters (Shift-side drills) */
  initials?: string;
}

export interface Targets {
  wpm: number;
  accuracy: number;
}

export interface KeyStat {
  hits: number;
  misses: number;
  /** total latency in ms over `timed` hits */
  ms: number;
  timed: number;
}
export type KeyStats = Record<string, KeyStat>;

export interface SessionResult {
  id: string;
  at: number;
  durationMs: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errors: number;
  uncorrected: number;
  chars: number;
  keystrokes: number;
  /** cumulative WPM sampled every second */
  series: number[];
  /** error count per second */
  errorSeries: number[];
  keyStats: KeyStats;
}

export type SourceRef =
  | { kind: "practice"; content: ContentType; lang?: CodeLang }
  | { kind: "lesson"; lessonId: string }
  | { kind: "plan"; day: number; taskId: string };

export interface SessionRecord {
  id: string;
  at: number;
  durationMs: number;
  wpm: number;
  rawWpm: number;
  accuracy: number;
  errors: number;
  chars: number;
  source: SourceRef;
  label: string;
}

export interface LessonProgress {
  bestWpm: number;
  bestAccuracy: number;
  attempts: number;
  passed: boolean;
  passedAt?: number;
}
export interface LevelsProgress {
  lessons: Record<string, LessonProgress>;
}

export interface TaskProgress {
  done: boolean;
  wpm: number;
  accuracy: number;
  at: number;
}
export interface PlanDayProgress {
  tasks: Record<string, TaskProgress>;
  completedAt?: number;
}
export interface PlanProgress {
  startedAt?: number;
  days: Record<number, PlanDayProgress>;
}

export interface DayActivity {
  date: string;
  seconds: number;
  sessions: number;
  chars: number;
  bestWpm: number;
  wpmSum: number;
  accSum: number;
  goalMet: boolean;
}
export type Activity = Record<string, DayActivity>;

export interface Outcome {
  passed: boolean | null;
  targets?: Targets;
  messages: string[];
  goalJustMet?: boolean;
}

export interface AppData {
  settings: Settings;
  levels: LevelsProgress;
  plan: PlanProgress;
  activity: Activity;
  keyStats: KeyStats;
  history: SessionRecord[];
}
