import { describe, expect, it } from "vitest";
import { flattenLessons, LEVELS } from "./registry";
import {
  emptyLevelsProgress,
  isLessonUnlocked,
  levelStatus,
  meetsTargets,
  nextLessonId,
  recordLessonAttempt,
} from "./logic";

describe("level registry", () => {
  it("auto-registers levels in order with unique lesson ids", () => {
    expect(LEVELS.map((l) => l.id)).toEqual([
      "home-row",
      "top-row",
      "bottom-row",
      "capitals",
      "numbers",
      "punctuation",
      "code",
    ]);
    const ids = flattenLessons().map((f) => f.lesson.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("difficulty (targets) never decreases within a level", () => {
    for (const level of LEVELS) {
      for (let i = 1; i < level.lessons.length; i++) {
        expect(level.lessons[i].targets.wpm).toBeGreaterThanOrEqual(level.lessons[i - 1].targets.wpm);
        expect(level.lessons[i].targets.accuracy).toBeGreaterThanOrEqual(level.lessons[i - 1].targets.accuracy);
      }
    }
  });
});

describe("unlocking", () => {
  const first = LEVELS[0].lessons[0];

  it("only the first lesson is unlocked initially", () => {
    const p = emptyLevelsProgress();
    expect(isLessonUnlocked(p, first.id)).toBe(true);
    expect(isLessonUnlocked(p, LEVELS[0].lessons[1].id)).toBe(false);
    expect(levelStatus(p, LEVELS[1])).toBe("locked");
  });

  it("meetsTargets needs both WPM and accuracy", () => {
    const t = { wpm: 10, accuracy: 90 };
    expect(meetsTargets({ wpm: 10, accuracy: 90 }, t)).toBe(true);
    expect(meetsTargets({ wpm: 20, accuracy: 89.9 }, t)).toBe(false);
    expect(meetsTargets({ wpm: 9.9, accuracy: 100 }, t)).toBe(false);
  });

  it("a failed attempt does not unlock but records bests", () => {
    const r = recordLessonAttempt(emptyLevelsProgress(), first.id, { wpm: 3, accuracy: 99 }, 1);
    expect(r.passed).toBe(false);
    expect(r.progress.lessons[first.id]).toMatchObject({ attempts: 1, bestWpm: 3, passed: false });
    expect(isLessonUnlocked(r.progress, LEVELS[0].lessons[1].id)).toBe(false);
  });

  it("passing unlocks the next lesson, and the next level after the last lesson", () => {
    let p = emptyLevelsProgress();
    for (const lesson of LEVELS[0].lessons) {
      const r = recordLessonAttempt(p, lesson.id, { wpm: 99, accuracy: 100 }, 5);
      expect(r.firstPass).toBe(true);
      expect(r.unlockedLessonId).toBe(nextLessonId(lesson.id));
      p = r.progress;
    }
    expect(levelStatus(p, LEVELS[0])).toBe("complete");
    expect(levelStatus(p, LEVELS[1])).toBe("available");
  });

  it("keeps passed state after a later poor attempt", () => {
    let p = recordLessonAttempt(emptyLevelsProgress(), first.id, { wpm: 99, accuracy: 100 }, 1).progress;
    const r = recordLessonAttempt(p, first.id, { wpm: 1, accuracy: 50 }, 2);
    p = r.progress;
    expect(p.lessons[first.id].passed).toBe(true);
    expect(p.lessons[first.id].bestWpm).toBe(99);
    expect(r.firstPass).toBe(false);
  });
});
