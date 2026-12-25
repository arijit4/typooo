import type { AppData, Outcome, SessionRecord, SessionResult, SourceRef, Targets } from "@/core/types";
import { findLesson, recordLessonAttempt } from "@/modules/lessons";
import { ACTIVE_PLAN, recordTaskAttempt } from "@/modules/plan";
import { computeStreak, recordActivity } from "@/modules/streak/streak";
import { HISTORY_LIMIT, mergeKeyStats } from "@/modules/stats/aggregate";

export interface RecordContext {
  now: number;
  today: string;
  label: string;
  /** targets for plan tasks (resolved by the page, may depend on the day) */
  targets?: Targets;
}

/** Pure: folds a finished session into app data and reports what happened. */
export function applySession(
  data: AppData,
  result: SessionResult,
  source: SourceRef,
  ctx: RecordContext,
): { next: AppData; outcome: Outcome } {
  const goalSeconds = data.settings.dailyGoalMinutes * 60;
  const before = computeStreak(data.activity, ctx.today);

  const record: SessionRecord = {
    id: result.id,
    at: ctx.now,
    durationMs: result.durationMs,
    wpm: result.wpm,
    rawWpm: result.rawWpm,
    accuracy: result.accuracy,
    errors: result.errors,
    chars: result.chars,
    source,
    label: ctx.label,
  };

  const activity = recordActivity(
    data.activity,
    {
      date: ctx.today,
      seconds: Math.max(1, Math.round(result.durationMs / 1000)),
      chars: result.chars,
      wpm: result.wpm,
      accuracy: result.accuracy,
    },
    goalSeconds,
  );

  let next: AppData = {
    ...data,
    activity,
    keyStats: mergeKeyStats(data.keyStats, result.keyStats),
    history: [...data.history, record].slice(-HISTORY_LIMIT),
  };

  const outcome: Outcome = { passed: null, messages: [] };

  if (source.kind === "lesson") {
    const found = findLesson(source.lessonId);
    const r = recordLessonAttempt(next.levels, source.lessonId, result, ctx.now);
    next = { ...next, levels: r.progress };
    outcome.targets = found?.lesson.targets;
    outcome.passed = r.passed;
    if (r.unlockedLessonId) {
      const nl = findLesson(r.unlockedLessonId);
      if (nl) outcome.messages.push(`Unlocked: ${nl.lesson.title}`);
    }
  } else if (source.kind === "plan") {
    const targets = ctx.targets ?? { wpm: 0, accuracy: 0 };
    const r = recordTaskAttempt(next.plan, ACTIVE_PLAN, source.day, source.taskId, targets, result, ctx.now);
    next = { ...next, plan: r.plan };
    outcome.targets = targets;
    outcome.passed = r.passed;
    if (source.lessonId) {
      const lr = recordLessonAttempt(next.levels, source.lessonId, result, ctx.now);
      next = { ...next, levels: lr.progress };
      if (lr.firstPass) outcome.messages.push("Lesson also counts toward your levels.");
    }
    if (r.planCompleted) outcome.messages.push("Plan complete. You finished all 10 days.");
    else if (r.dayCompleted) outcome.messages.push(`Day ${source.day} complete.`);
  }

  const after = computeStreak(next.activity, ctx.today);
  if (!before.todayMet && after.todayMet) {
    outcome.goalJustMet = true;
    outcome.messages.push(`Daily goal reached. Streak: ${after.current} day${after.current === 1 ? "" : "s"}.`);
  }
  return { next, outcome };
}
