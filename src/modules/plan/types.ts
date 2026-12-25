import type { Targets, TextRequest } from "@/core/types";

export type PlanTask =
  | { id: string; type: "lesson"; lessonId: string; title?: string; targets?: Targets }
  | {
      id: string;
      type: "revision";
      title: string;
      count?: number;
      /** keys to drill when the user has no weak-key data yet */
      fallbackKeys: string;
      targets?: Targets;
    }
  | { id: string; type: "practice"; title: string; text: Omit<TextRequest, "seed">; targets?: Targets }
  | { id: string; type: "test"; title: string; text: Omit<TextRequest, "seed">; targets: Targets };

export interface PlanDef {
  id: string;
  title: string;
  days: PlanDay[];
}

export interface PlanDay {
  day: number;
  title: string;
  focus: string;
  /** Daily goal. Applies to every task without its own targets. */
  goal: Targets;
  tasks: PlanTask[];
}
