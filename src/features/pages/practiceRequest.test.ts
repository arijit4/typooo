import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS } from "@/modules/settings/schema";
import { buildPracticeRequest } from "./practiceRequest";

describe("buildPracticeRequest", () => {
  it("keeps timed text independent of the word-count setting", () => {
    const settings = { ...DEFAULT_SETTINGS, contentType: "time" as const, timeLimitSeconds: 200, wordCount: 10 };
    expect(buildPracticeRequest(settings, 7)).toMatchObject({ kind: "words", count: 100, seed: 7 });
  });

  it("keeps the configured word count for Words mode", () => {
    const settings = { ...DEFAULT_SETTINGS, contentType: "words" as const, timeLimitSeconds: 100, wordCount: 25 };
    expect(buildPracticeRequest(settings, 7)).toMatchObject({ kind: "words", count: 25, seed: 7 });
  });
});
