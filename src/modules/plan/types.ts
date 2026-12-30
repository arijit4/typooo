import type { Targets, TextRequest } from "@/core/types";

export type PlanTask =
  /** timed review of the user's weakest keys, built at run time */
  | { id: string; type: "warmup"; title: string }
  | {
      id: string;
      type: "practice";
      title: string;
      text: Omit<TextRequest, "seed">;
      targets?: Targets;
      /** when set, the task lasts this long instead of ending with the text */
      timeLimitSeconds?: number;
    }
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
  /** groups days on the plan page */
  phase: string;
  /** characters first taught on this day */
  newKeys: string;
  /** Daily goal. Applies to every task without its own targets. */
  goal: Targets;
  tasks: PlanTask[];
}
