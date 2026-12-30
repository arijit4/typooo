import { describe, expect, it } from "vitest";
import { ACTIVE_PLAN } from "@/modules/plan/logic";
import { DEFAULT_SETTINGS } from "@/modules/settings/schema";
import { buildPracticeRequest, practiceCharset } from "./practiceRequest";

describe("buildPracticeRequest", () => {
  it("keeps timed text independent of the word-count setting", () => {
    const settings = { ...DEFAULT_SETTINGS, contentType: "time" as const, timeLimitSeconds: 200, wordCount: 10 };
    expect(buildPracticeRequest(settings, 7, "asdfjkl")).toMatchObject({ kind: "words", count: 100, charset: "asdfjkl", seed: 7 });
  });

  it("keeps the configured word count for Words mode", () => {
    const settings = { ...DEFAULT_SETTINGS, contentType: "words" as const, timeLimitSeconds: 100, wordCount: 25 };
    expect(buildPracticeRequest(settings, 7, "asdfjkl")).toMatchObject({ kind: "words", count: 25, charset: "asdfjkl", seed: 7 });
  });

  it("limits practice to the keys of completed course days", () => {
    const done = { done: true, wpm: 20, accuracy: 95, at: 1 };
    const days = Object.fromEntries(
      ACTIVE_PLAN.days.slice(0, 7).map((d) => [d.day, { tasks: Object.fromEntries(d.tasks.map((t) => [t.id, done])) }]),
    );
    const charset = practiceCharset({ days });

    for (const key of "qwertyui") expect(charset).toContain(key === "q" ? "w" : key);
    expect(charset).not.toMatch(/[zxcvbnm]/);
    expect(practiceCharset({ days: {} })).toBe("asdfjkl");
  });
});
