import type { PlanProgress, Settings, TextRequest } from "@/core/types";
import { ACTIVE_PLAN, isDayComplete } from "@/modules/plan/logic";

/** Practice words use the home row plus every letter from completed course days. */
export function practiceCharset(progress: PlanProgress): string {
  const done = ACTIVE_PLAN.days.filter((day) => isDayComplete(progress, day)).map((day) => day.newKeys);
  return [...new Set(["asdfjkl", ...done].join("").replace(/[^a-z]/g, ""))].join("");
}

/** Maps practice settings to a text request (pure, so it is easy to test and extend). */
export function buildPracticeRequest(s: Settings, seed: number, charset?: string): TextRequest {
  switch (s.contentType) {
    case "time":
      return {
        kind: "words",
        count: 100,
        charset,
        punctuation: s.punctuation ? 0.25 : 0,
        digits: s.numbers ? 0.15 : 0,
        capitals: s.punctuation ? 0.2 : 0,
        seed,
      };
    case "quote":
      return { kind: "quote", seed };
    case "zen":
      return { kind: "words", count: 1000, charset, seed };
    case "custom":
      return { kind: "custom", text: s.customText, seed };
    case "words":
      return {
        kind: "words",
        count: s.wordCount,
        charset,
        punctuation: s.punctuation ? 0.25 : 0,
        digits: s.numbers ? 0.15 : 0,
        capitals: s.punctuation ? 0.2 : 0,
        seed,
      };
  }
}
