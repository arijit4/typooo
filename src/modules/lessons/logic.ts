import type { LessonProgress, LevelsProgress, Targets } from "@/core/types";
import { flattenLessons, LEVELS } from "./registry";
import type { LevelDef } from "./types";

export const emptyLevelsProgress = (): LevelsProgress => ({ lessons: {} });

export function meetsTargets(result: { wpm: number; accuracy: number }, targets: Targets): boolean {
  return result.wpm >= targets.wpm && result.accuracy >= targets.accuracy;
}

/** A lesson unlocks when the previous lesson (across levels) has been passed. */
export function isLessonUnlocked(progress: LevelsProgress, lessonId: string, levels: LevelDef[] = LEVELS): boolean {
  const flat = flattenLessons(levels);
  const i = flat.findIndex((f) => f.lesson.id === lessonId);
  if (i < 0) return false;
  if (i === 0) return true;
  return progress.lessons[flat[i - 1].lesson.id]?.passed === true;
}

export type LevelStatus = "locked" | "available" | "complete";

export function levelStatus(progress: LevelsProgress, level: LevelDef, levels: LevelDef[] = LEVELS): LevelStatus {
  if (level.lessons.every((l) => progress.lessons[l.id]?.passed)) return "complete";
  return isLessonUnlocked(progress, level.lessons[0].id, levels) ? "available" : "locked";
}

export interface LessonAttempt {
  progress: LevelsProgress;
  passed: boolean;
  firstPass: boolean;
  unlockedLessonId?: string;
}

export function recordLessonAttempt(
  progress: LevelsProgress,
  lessonId: string,
  result: { wpm: number; accuracy: number },
  now: number,
  levels: LevelDef[] = LEVELS,
): LessonAttempt {
  const flat = flattenLessons(levels);
  const idx = flat.findIndex((f) => f.lesson.id === lessonId);
  if (idx < 0) return { progress, passed: false, firstPass: false };
  const lesson = flat[idx].lesson;
  const prev: LessonProgress = progress.lessons[lessonId] ?? { bestWpm: 0, bestAccuracy: 0, attempts: 0, passed: false };
  const passed = meetsTargets(result, lesson.targets);
  const firstPass = passed && !prev.passed;
  const next: LessonProgress = {
    bestWpm: Math.max(prev.bestWpm, result.wpm),
    bestAccuracy: Math.max(prev.bestAccuracy, result.accuracy),
    attempts: prev.attempts + 1,
    passed: prev.passed || passed,
    passedAt: firstPass ? now : prev.passedAt,
  };
  return {
    progress: { lessons: { ...progress.lessons, [lessonId]: next } },
    passed,
    firstPass,
    unlockedLessonId: firstPass ? flat[idx + 1]?.lesson.id : undefined,
  };
}

export function nextLessonId(lessonId: string, levels: LevelDef[] = LEVELS): string | undefined {
  const flat = flattenLessons(levels);
  const i = flat.findIndex((f) => f.lesson.id === lessonId);
  return i >= 0 ? flat[i + 1]?.lesson.id : undefined;
}

export function overallProgress(progress: LevelsProgress, levels: LevelDef[] = LEVELS) {
  const flat = flattenLessons(levels);
  const done = flat.filter((f) => progress.lessons[f.lesson.id]?.passed).length;
  return { done, total: flat.length };
}
