import { describe, expect, it } from "vitest";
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

  it("limits practice to passed lesson keys and keeps bottom-row keys locked", () => {
    const passedIds = ["home-1", "home-2", "home-3", "top-1", "top-2", "top-3"];
    const progress = {
      lessons: Object.fromEntries(passedIds.map((id) => [id, { bestWpm: 10, bestAccuracy: 95, attempts: 1, passed: true }])),
    };
    const charset = practiceCharset(progress);

    expect(charset).toContain("qwertyuiop");
    expect(charset).not.toMatch(/[zxcvbnm]/);
    expect(practiceCharset({ lessons: {} })).not.toMatch(/[zxcvbnm]/);
  });
});
