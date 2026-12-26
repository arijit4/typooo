import type { LevelsProgress, Settings, TextRequest } from "@/core/types";
import { flattenLessons, LEVELS } from "@/modules/lessons/registry";

export function practiceCharset(progress: LevelsProgress): string {
  const keys = [
    LEVELS[0]?.lessons[0]?.keys ?? "",
    ...flattenLessons().filter(({ lesson }) => progress.lessons[lesson.id]?.passed).map(({ lesson }) => lesson.keys ?? ""),
  ].join("");
  return [...new Set([...keys].filter((key) => /[a-z]/.test(key)))].join("");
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
