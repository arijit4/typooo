import { describe, expect, it } from "vitest";
import { addDays, dateKey, daysBetween } from "@/core/date";
import type { Activity } from "@/core/types";
import { computeStreak, monthGrid, recordActivity } from "./streak";

const entry = (date: string, seconds: number, wpm = 30) => ({ date, seconds, chars: 100, wpm, accuracy: 95 });

function build(dates: string[]): Activity {
  let a: Activity = {};
  for (const d of dates) a = recordActivity(a, entry(d, 600), 300);
  return a;
}

describe("date helpers", () => {
  it("adds days across month and year boundaries", () => {
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2024-12-31", 1)).toBe("2025-01-01");
    expect(addDays("2025-03-01", -1)).toBe("2025-02-28");
  });
  it("is stable across DST changes", () => {
    expect(addDays("2024-03-10", 1)).toBe("2024-03-11");
    expect(addDays("2024-11-03", 1)).toBe("2024-11-04");
    expect(daysBetween("2024-03-09", "2024-03-12")).toBe(3);
  });
  it("formats local keys", () => {
    expect(dateKey(new Date(2024, 0, 5, 23, 59))).toBe("2024-01-05");
  });
});

describe("recordActivity", () => {
  it("accumulates seconds and only marks goal met when reached", () => {
    let a = recordActivity({}, entry("2024-05-01", 120), 300);
    expect(a["2024-05-01"].goalMet).toBe(false);
    a = recordActivity(a, entry("2024-05-01", 200, 50), 300);
    const day = a["2024-05-01"];
    expect(day.seconds).toBe(320);
    expect(day.sessions).toBe(2);
    expect(day.goalMet).toBe(true);
    expect(day.bestWpm).toBe(50);
  });
  it("goalMet is sticky if the goal changes later", () => {
    let a = recordActivity({}, entry("2024-05-01", 400), 300);
    a = recordActivity(a, entry("2024-05-01", 1), 99999);
    expect(a["2024-05-01"].goalMet).toBe(true);
  });
  it("does not mutate its input", () => {
    const a: Activity = {};
    recordActivity(a, entry("2024-05-01", 400), 300);
    expect(Object.keys(a)).toHaveLength(0);
  });
});

describe("computeStreak", () => {
  it("is zero with no activity", () => {
    expect(computeStreak({}, "2024-05-10")).toMatchObject({ current: 0, best: 0, atRisk: false });
  });

  it("counts consecutive days ending today", () => {
    const a = build(["2024-05-08", "2024-05-09", "2024-05-10"]);
    const s = computeStreak(a, "2024-05-10");
    expect(s.current).toBe(3);
    expect(s.todayMet).toBe(true);
    expect(s.atRisk).toBe(false);
  });

  it("keeps the streak alive until the day ends (at risk)", () => {
    const a = build(["2024-05-08", "2024-05-09"]);
    const s = computeStreak(a, "2024-05-10");
    expect(s.current).toBe(2);
    expect(s.atRisk).toBe(true);
  });

  it("resets after a missed day", () => {
    const a = build(["2024-05-05", "2024-05-06", "2024-05-07"]);
    const s = computeStreak(a, "2024-05-10");
    expect(s.current).toBe(0);
    expect(s.best).toBe(3);
  });

  it("finds the best streak in history", () => {
    const a = build(["2024-01-01", "2024-01-02", "2024-01-03", "2024-01-04", "2024-01-10", "2024-01-11"]);
    const s = computeStreak(a, "2024-01-11");
    expect(s.current).toBe(2);
    expect(s.best).toBe(4);
  });

  it("ignores days where the goal was not met", () => {
    let a = build(["2024-05-08", "2024-05-10"]);
    a = recordActivity(a, entry("2024-05-09", 10), 300);
    expect(computeStreak(a, "2024-05-10").current).toBe(1);
  });

  it("handles streaks across month/year boundaries", () => {
    const a = build(["2023-12-30", "2023-12-31", "2024-01-01"]);
    expect(computeStreak(a, "2024-01-01").current).toBe(3);
  });
});

describe("monthGrid", () => {
  it("builds Monday-first weeks that cover the month", () => {
    const grid = monthGrid(2024, 4, {}, "2024-05-15"); // May 2024 starts on Wednesday
    expect(grid[0][0].date).toBe("2024-04-29");
    expect(grid[0][2].date).toBe("2024-05-01");
    expect(grid[0][2].inMonth).toBe(true);
    expect(grid.flat().filter((c) => c.inMonth)).toHaveLength(31);
    expect(grid.flat().find((c) => c.isToday)?.date).toBe("2024-05-15");
  });
});
