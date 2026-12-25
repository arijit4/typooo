import type { TextRequest, Targets } from "@/core/types";

export interface LessonDef {
  id: string;
  title: string;
  description: string;
  /** Text recipe. A fresh seed is applied for every attempt. */
  text: Omit<TextRequest, "seed">;
  /** Accuracy and WPM needed in a single attempt to pass and unlock the next lesson. */
  targets: Targets;
  /** Keys introduced or emphasised (shown as chips) */
  keys?: string;
}

export interface LevelDef {
  id: string;
  /** Sort order. Levels unlock in this order. */
  order: number;
  title: string;
  summary: string;
  lessons: LessonDef[];
}
