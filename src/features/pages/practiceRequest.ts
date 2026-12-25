import type { Settings, TextRequest } from "@/core/types";

/** Maps practice settings to a text request (pure, so it is easy to test and extend). */
export function buildPracticeRequest(s: Settings, seed: number): TextRequest {
  switch (s.contentType) {
    case "time":
      return {
        kind: "words",
        count: 100,
        punctuation: s.punctuation ? 0.25 : 0,
        digits: s.numbers ? 0.15 : 0,
        capitals: s.punctuation ? 0.2 : 0,
        seed,
      };
    case "quote":
      return { kind: "quote", seed };
    case "zen":
      return { kind: "words", count: 1000, seed };
    case "custom":
      return { kind: "custom", text: s.customText, seed };
    case "words":
      return {
        kind: "words",
        count: s.wordCount,
        punctuation: s.punctuation ? 0.25 : 0,
        digits: s.numbers ? 0.15 : 0,
        capitals: s.punctuation ? 0.2 : 0,
        seed,
      };
  }
}
