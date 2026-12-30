import { describe, expect, it } from "vitest";
import { generateText } from "@/modules/content";
import {
  ACTIVE_PLAN,
  currentDay,
  emptyPlanProgress,
  isDayComplete,
  isDayUnlocked,
  isTaskUnlocked,
  learnedKeys,
  recordTaskAttempt,
  resolveTask,
  warmupKeys,
} from "./logic";

const stat = (hits: number, misses: number) => ({ hits, misses, ms: hits * 200, timed: hits });
/** a user who struggles with every key there is */
const allWeak = Object.fromEntries([..."abcdefghijklmnopqrstuvwxyzABC0123456789;,./'\"(){}"].map((c) => [c, stat(10, 5)]));
const good = { wpm: 99, accuracy: 100 };

describe("course data", () => {
  it("has 20 sequential days with unique task ids and a final test", () => {
    expect(ACTIVE_PLAN.days.map((d) => d.day)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    for (const d of ACTIVE_PLAN.days) expect(new Set(d.tasks.map((t) => t.id)).size).toBe(d.tasks.length);
    expect(ACTIVE_PLAN.days[19].tasks.at(-1)).toMatchObject({ type: "test", title: "Final test" });
  });

  it("starts every day after the first with the weak-key warm-up", () => {
    for (const d of ACTIVE_PLAN.days.slice(1)) expect(d.tasks[0].type).toBe("warmup");
    for (const d of ACTIVE_PLAN.days) expect(d.tasks.length).toBeGreaterThanOrEqual(5);
  });

  it("never asks for a key before it has been taught", () => {
    const failures: string[] = [];
    for (const day of ACTIVE_PLAN.days) {
      for (const task of day.tasks) {
        for (const stats of [{}, allWeak]) {
          const r = resolveTask(ACTIVE_PLAN, day, task, stats);
          // the warm-up comes before today's new keys are introduced
          const known = new Set([...learnedKeys(ACTIVE_PLAN, r.type === "warmup" ? day.day - 1 : day.day), " ", "\n"]);
          // free-form content only appears once the whole keyboard is taught
          if (day.day >= 18 && ["code", "paragraph", "sentences"].includes(r.request.kind)) continue;
          for (let seed = 1; seed <= 25; seed++) {
            const text = generateText({ ...r.request, seed });
            expect(text.length).toBeGreaterThan(0);
            const bad = [...new Set([...text].filter((c) => !known.has(c)))];
            if (bad.length) failures.push(`day ${day.day} ${task.id} seed ${seed}: ${bad.join("")}`);
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });

  it("drills the new keys on the day they arrive", () => {
    for (const day of ACTIVE_PLAN.days.slice(1, 12)) {
      const meet = resolveTask(ACTIVE_PLAN, day, day.tasks[1], {});
      const text = generateText({ ...meet.request, seed: 3 });
      for (const key of day.newKeys) expect(text).toContain(key);
    }
  });

  it("capital days are full of capitals", () => {
    for (const day of ACTIVE_PLAN.days.filter((d) => d.phase === "Capitals")) {
      for (const task of day.tasks.slice(1)) {
        const text = generateText({ ...resolveTask(ACTIVE_PLAN, day, task, {}).request, seed: 7 });
        const words = text.split(" ");
        const capitalised = words.filter((w) => /[A-Z]/.test(w)).length;
        expect(capitalised / words.length, `day ${day.day} ${task.id}`).toBeGreaterThan(0.25);
      }
    }
  });
});

describe("warm-up keys", () => {
  it("picks the user's weak keys, but only ones already taught", () => {
    const r = warmupKeys(ACTIVE_PLAN, 3, { a: stat(10, 8), z: stat(10, 9), s: stat(40, 0) });
    expect(r.keys[0]).toBe("a");
    expect(r.keys).not.toContain("z");
    expect(r.personal).toBe(1);
    expect(r.keys.length).toBeGreaterThanOrEqual(4);
  });

  it("falls back to recently taught keys without data", () => {
    expect(warmupKeys(ACTIVE_PLAN, 2, {}).keys.sort()).toEqual(["d", "f", "j", "k"]);
  });

  it("lasts two minutes", () => {
    const day = ACTIVE_PLAN.days[1];
    expect(resolveTask(ACTIVE_PLAN, day, day.tasks[0], {}).timeLimitSeconds).toBe(120);
  });
});

describe("plan progress", () => {
  const day1 = ACTIVE_PLAN.days[0];

  it("unlocks tasks in order and day 2 once day 1 is done", () => {
    let p = emptyPlanProgress();
    expect(isTaskUnlocked(p, ACTIVE_PLAN, day1, day1.tasks[0].id)).toBe(true);
    expect(isTaskUnlocked(p, ACTIVE_PLAN, day1, day1.tasks[1].id)).toBe(false);
    expect(isDayUnlocked(p, ACTIVE_PLAN, 2)).toBe(false);
    for (const t of day1.tasks) {
      const r = resolveTask(ACTIVE_PLAN, day1, t, {});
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
    const r = resolveTask(ACTIVE_PLAN, day1, t, {});
    const res = recordTaskAttempt(emptyPlanProgress(), ACTIVE_PLAN, 1, t.id, r.targets, { wpm: 1, accuracy: 50 }, 1);
    expect(res.passed).toBe(false);
    expect(res.plan.days[1].tasks[t.id].done).toBe(false);
  });

  it("reports day and plan completion exactly once", () => {
    let p = emptyPlanProgress();
    let completions = 0;
    let planDone = 0;
    for (const d of ACTIVE_PLAN.days) {
      for (const t of d.tasks) {
        const r = resolveTask(ACTIVE_PLAN, d, t, {});
        const res = recordTaskAttempt(p, ACTIVE_PLAN, d.day, t.id, r.targets, good, 5);
        p = res.plan;
        if (res.dayCompleted) completions++;
        if (res.planCompleted) planDone++;
      }
    }
    expect(completions).toBe(20);
    expect(planDone).toBe(1);
    expect(currentDay(p, ACTIVE_PLAN)).toBeNull();
  });
});
