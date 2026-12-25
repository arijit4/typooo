import { describe, expect, it } from "vitest";
import { findLesson } from "@/modules/lessons";
import {
  ACTIVE_PLAN,
  currentDay,
  emptyPlanProgress,
  isDayComplete,
  isDayUnlocked,
  recordTaskAttempt,
  resolveTask,
} from "./logic";

describe("plan data", () => {
  it("has 10 days and a graded final test on day 10", () => {
    expect(ACTIVE_PLAN.days).toHaveLength(10);
    const last = ACTIVE_PLAN.days[9];
    expect(last.tasks.some((t) => t.type === "test")).toBe(true);
  });

  it("only references lessons that exist", () => {
    for (const d of ACTIVE_PLAN.days)
      for (const t of d.tasks) if (t.type === "lesson") expect(findLesson(t.lessonId)).toBeDefined();
  });

  it("every task resolves", () => {
    for (const d of ACTIVE_PLAN.days) for (const t of d.tasks) expect(resolveTask(d, t, [])).not.toBeNull();
  });
});

describe("plan progress", () => {
  const day1 = ACTIVE_PLAN.days[0];
  const good = { wpm: 99, accuracy: 100 };

  it("unlocks day 2 only when every task of day 1 is passed", () => {
    let p = emptyPlanProgress();
    expect(isDayUnlocked(p, ACTIVE_PLAN, 2)).toBe(false);
    for (const t of day1.tasks) {
      const r = resolveTask(day1, t, [])!;
      const res = recordTaskAttempt(p, ACTIVE_PLAN, 1, t.id, r.targets, good, 100);
      p = res.plan;
      expect(res.passed).toBe(true);
    }
    expect(isDayComplete(p, day1)).toBe(true);
    expect(isDayUnlocked(p, ACTIVE_PLAN, 2)).toBe(true);
    expect(currentDay(p, ACTIVE_PLAN)?.day).toBe(2);
  });

  it("a failed attempt does not complete the task", () => {
    const t = day1.tasks[0];
    const r = resolveTask(day1, t, [])!;
    const res = recordTaskAttempt(emptyPlanProgress(), ACTIVE_PLAN, 1, t.id, r.targets, { wpm: 1, accuracy: 50 }, 1);
    expect(res.passed).toBe(false);
    expect(res.plan.days[1].tasks[t.id].done).toBe(false);
  });

  it("reports day and plan completion exactly once", () => {
    let p = emptyPlanProgress();
    let completions = 0;
    let planDone = false;
    for (const d of ACTIVE_PLAN.days) {
      for (const t of d.tasks) {
        const r = resolveTask(d, t, [])!;
        const res = recordTaskAttempt(p, ACTIVE_PLAN, d.day, t.id, r.targets, good, 5);
        p = res.plan;
        if (res.dayCompleted) completions++;
        if (res.planCompleted) planDone = true;
      }
    }
    expect(completions).toBe(10);
    expect(planDone).toBe(true);
    expect(currentDay(p, ACTIVE_PLAN)).toBeNull();
  });

  it("revision tasks use the user's weak keys when known", () => {
    const d = ACTIVE_PLAN.days[1];
    const task = d.tasks.find((t) => t.type === "revision")!;
    const r = resolveTask(d, task, ["z", "q"])!;
    expect(r.request.keys).toBe("zq");
    expect(resolveTask(d, task, [])!.request.keys).toBe("gh;");
  });
});
