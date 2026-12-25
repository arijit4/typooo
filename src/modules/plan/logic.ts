import type { PlanProgress, Targets, TextRequest } from "@/core/types";
import { findLesson } from "@/modules/lessons";
import type { PlanDay, PlanDef, PlanTask } from "./types";

const modules = import.meta.glob<{ default: PlanDef }>("./data/*.ts", { eager: true });

/** Plans are auto-registered; the first one (by id) is the active plan. */
export const PLANS: PlanDef[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.id.localeCompare(b.id));
export const ACTIVE_PLAN: PlanDef = PLANS[0];

export const emptyPlanProgress = (): PlanProgress => ({ days: {} });

export interface ResolvedTask {
  id: string;
  type: PlanTask["type"];
  title: string;
  subtitle: string;
  request: Omit<TextRequest, "seed">;
  targets: Targets;
  lessonId?: string;
}

export function resolveTask(day: PlanDay, task: PlanTask, weakKeys: string[]): ResolvedTask | null {
  switch (task.type) {
    case "lesson": {
      const found = findLesson(task.lessonId);
      if (!found) return null;
      return {
        id: task.id,
        type: "lesson",
        title: task.title ?? found.lesson.title,
        subtitle: found.level.title,
        request: found.lesson.text,
        targets: task.targets ?? found.lesson.targets,
        lessonId: task.lessonId,
      };
    }
    case "revision": {
      const keys = weakKeys.length ? weakKeys.join("") : task.fallbackKeys;
      return {
        id: task.id,
        type: "revision",
        title: task.title,
        subtitle: weakKeys.length ? `Your weak keys: ${weakKeys.join(" ").toUpperCase()}` : "Warm-up on common trouble keys",
        request: { kind: "weak", keys, count: task.count ?? 20 },
        targets: task.targets ?? day.goal,
      };
    }
    case "practice":
      return {
        id: task.id,
        type: "practice",
        title: task.title,
        subtitle: "Practice",
        request: task.text,
        targets: task.targets ?? day.goal,
      };
    case "test":
      return { id: task.id, type: "test", title: task.title, subtitle: "Graded test", request: task.text, targets: task.targets };
  }
}

export function isTaskDone(plan: PlanProgress, day: number, taskId: string): boolean {
  return plan.days[day]?.tasks[taskId]?.done === true;
}

export function isDayComplete(plan: PlanProgress, day: PlanDay): boolean {
  return day.tasks.every((t) => isTaskDone(plan, day.day, t.id));
}

/** Day N is available once day N-1 is complete. */
export function isDayUnlocked(plan: PlanProgress, def: PlanDef, dayNumber: number): boolean {
  if (dayNumber <= 1) return true;
  const prev = def.days.find((d) => d.day === dayNumber - 1);
  return prev ? isDayComplete(plan, prev) : false;
}

export function currentDay(plan: PlanProgress, def: PlanDef): PlanDay | null {
  return def.days.find((d) => !isDayComplete(plan, d)) ?? null;
}

export interface TaskRecordResult {
  plan: PlanProgress;
  passed: boolean;
  dayCompleted: boolean;
  planCompleted: boolean;
}

export function recordTaskAttempt(
  plan: PlanProgress,
  def: PlanDef,
  dayNumber: number,
  taskId: string,
  targets: Targets,
  result: { wpm: number; accuracy: number },
  now: number,
): TaskRecordResult {
  const day = def.days.find((d) => d.day === dayNumber);
  if (!day) return { plan, passed: false, dayCompleted: false, planCompleted: false };
  const passed = result.wpm >= targets.wpm && result.accuracy >= targets.accuracy;
  const prevDay = plan.days[dayNumber] ?? { tasks: {} };
  const prevTask = prevDay.tasks[taskId];
  const wasComplete = isDayComplete(plan, day);

  const task = {
    done: prevTask?.done || passed,
    wpm: Math.max(prevTask?.wpm ?? 0, result.wpm),
    accuracy: Math.max(prevTask?.accuracy ?? 0, result.accuracy),
    at: passed ? now : (prevTask?.at ?? now),
  };
  let nextDay = { ...prevDay, tasks: { ...prevDay.tasks, [taskId]: task } };
  const nextPlan: PlanProgress = {
    startedAt: plan.startedAt ?? now,
    days: { ...plan.days, [dayNumber]: nextDay },
  };
  const complete = isDayComplete(nextPlan, day);
  if (complete && !wasComplete) {
    nextDay = { ...nextDay, completedAt: now };
    nextPlan.days[dayNumber] = nextDay;
  }
  const dayCompleted = complete && !wasComplete;
  const planCompleted = dayCompleted && def.days.every((d) => isDayComplete(nextPlan, d));
  return { plan: nextPlan, passed, dayCompleted, planCompleted };
}

export function planStats(plan: PlanProgress, def: PlanDef) {
  const daysDone = def.days.filter((d) => isDayComplete(plan, d)).length;
  const tasksTotal = def.days.reduce((n, d) => n + d.tasks.length, 0);
  const tasksDone = def.days.reduce((n, d) => n + d.tasks.filter((t) => isTaskDone(plan, d.day, t.id)).length, 0);
  return { daysDone, daysTotal: def.days.length, tasksDone, tasksTotal };
}
