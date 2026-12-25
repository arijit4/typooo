import type { LessonDef, LevelDef } from "./types";

const modules = import.meta.glob<{ default: LevelDef }>("./data/*.ts", { eager: true });

/** All levels, auto-registered from ./data/*.ts and sorted by `order`. */
export const LEVELS: LevelDef[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order);

export interface FlatLesson {
  level: LevelDef;
  lesson: LessonDef;
  index: number;
}

export function flattenLessons(levels: LevelDef[] = LEVELS): FlatLesson[] {
  const out: FlatLesson[] = [];
  for (const level of levels) for (const lesson of level.lessons) out.push({ level, lesson, index: out.length });
  return out;
}

export function findLesson(id: string, levels: LevelDef[] = LEVELS): FlatLesson | undefined {
  return flattenLessons(levels).find((f) => f.lesson.id === id);
}
