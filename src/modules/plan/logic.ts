import type { KeyStats, PlanProgress, Targets, TextRequest } from "@/core/types";
import { weakKeys } from "@/modules/stats/aggregate";
import course from "./data/course";
import type { PlanDay, PlanDef, PlanTask } from "./types";

export const ACTIVE_PLAN: PlanDef = course;

export const emptyPlanProgress = (): PlanProgress => ({ days: {} });

export const WARMUP_SECONDS = 120;
/** Finishing the two minutes is the point; this only rejects an idle or mashed run. */
const WARMUP_TARGETS: Targets = { wpm: 3, accuracy: 50 };

export interface ResolvedTask {
  id: string;
  type: PlanTask["type"];
  title: string;
  subtitle: string;
  request: Omit<TextRequest, "seed">;
  targets: Targets;
  timeLimitSeconds?: number;
}

/** Every character taught in days 1..dayNumber. */
export function learnedKeys(def: PlanDef, dayNumber: number): string {
  return def.days
    .filter((d) => d.day <= dayNumber)
    .map((d) => d.newKeys)
    .join("");
}

/**
 * Keys for the warm-up: the user's weakest among those taught before today,
 * topped up with the most recently taught keys when there is little data.
 */
export function warmupKeys(def: PlanDef, dayNumber: number, stats: KeyStats): { keys: string[]; personal: number } {
  const known = learnedKeys(def, dayNumber - 1);
  const weak = weakKeys(stats, 100)
    .map((w) => (/[A-Z]/.test(w.key) ? w.key.toLowerCase() : w.key))
    .filter((k) => known.includes(k));
  const keys = [...new Set(weak)].slice(0, 5);
  const personal = keys.length;
  const recent = [...known].reverse().filter((k) => !/[A-Z]/.test(k));
  for (const k of recent) {
    if (keys.length >= 4) break;
    if (!keys.includes(k)) keys.push(k);
  }
  return { keys, personal };
}

export function resolveTask(def: PlanDef, day: PlanDay, task: PlanTask, stats: KeyStats): ResolvedTask {
  const base = { id: task.id, type: task.type, title: task.title };
  switch (task.type) {
    case "warmup": {
      const { keys, personal } = warmupKeys(def, day.day, stats);
      const list = keys.join(" ").toUpperCase();
      return {
        ...base,
        subtitle: personal ? `Your weakest keys: ${list}` : `Recent keys: ${list}`,
        request: { kind: "weak", keys: keys.join(""), charset: learnedKeys(def, day.day - 1), count: 60 },
        targets: WARMUP_TARGETS,
        timeLimitSeconds: WARMUP_SECONDS,
      };
    }
    case "practice":
      return { ...base, subtitle: day.title, request: task.text, targets: task.targets ?? day.goal, timeLimitSeconds: task.timeLimitSeconds };
    case "test":
      return { ...base, subtitle: "Graded test", request: task.text, targets: task.targets };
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

/** Tasks inside a day are done in order, so the warm-up and key drills come first. */
export function isTaskUnlocked(plan: PlanProgress, def: PlanDef, day: PlanDay, taskId: string): boolean {
  const i = day.tasks.findIndex((t) => t.id === taskId);
  if (i < 0 || !isDayUnlocked(plan, def, day.day)) return false;
  return i === 0 || isTaskDone(plan, day.day, taskId) || isTaskDone(plan, day.day, day.tasks[i - 1].id);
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
