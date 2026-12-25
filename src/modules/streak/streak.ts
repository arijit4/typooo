import { addDays, dateKey, daysBetween, parseKey } from "@/core/date";
import type { Activity, DayActivity } from "@/core/types";

export interface ActivityEntry {
  date: string;
  seconds: number;
  chars: number;
  wpm: number;
  accuracy: number;
}

/**
 * Adds a finished session to the day's activity. `goalMet` is sticky: once a
 * day reaches the goal it stays met even if the goal setting changes later.
 */
export function recordActivity(activity: Activity, e: ActivityEntry, goalSeconds: number): Activity {
  const prev: DayActivity = activity[e.date] ?? {
    date: e.date,
    seconds: 0,
    sessions: 0,
    chars: 0,
    bestWpm: 0,
    wpmSum: 0,
    accSum: 0,
    goalMet: false,
  };
  const seconds = prev.seconds + e.seconds;
  const next: DayActivity = {
    ...prev,
    seconds,
    sessions: prev.sessions + 1,
    chars: prev.chars + e.chars,
    bestWpm: Math.max(prev.bestWpm, e.wpm),
    wpmSum: prev.wpmSum + e.wpm,
    accSum: prev.accSum + e.accuracy,
    goalMet: prev.goalMet || seconds >= goalSeconds,
  };
  return { ...activity, [e.date]: next };
}

export interface StreakInfo {
  current: number;
  best: number;
  todaySeconds: number;
  todayMet: boolean;
  /** Today's goal is not met yet, but a streak is still alive from yesterday. */
  atRisk: boolean;
}

export function computeStreak(activity: Activity, today: string): StreakInfo {
  const met = (d: string) => activity[d]?.goalMet === true;

  // current streak: walk back from today (or yesterday if today is still open)
  let cursor = met(today) ? today : addDays(today, -1);
  let current = 0;
  while (met(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  // best streak: longest run of consecutive met days
  const days = Object.keys(activity)
    .filter(met)
    .sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of days) {
    run = prev !== null && daysBetween(prev, d) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }

  return {
    current,
    best: Math.max(best, current),
    todaySeconds: activity[today]?.seconds ?? 0,
    todayMet: met(today),
    atRisk: !met(today) && current > 0,
  };
}

export interface CalendarCell {
  date: string;
  inMonth: boolean;
  day: DayActivity | null;
  isToday: boolean;
  isFuture: boolean;
}

/** Monday-first month grid (weeks x 7). */
export function monthGrid(year: number, month: number, activity: Activity, today: string): CalendarCell[][] {
  const first = dateKey(new Date(year, month, 1, 12));
  const jsDow = parseKey(first).getDay(); // 0 = Sunday
  const offset = (jsDow + 6) % 7;
  const start = addDays(first, -offset);
  const weeks: CalendarCell[][] = [];
  let cursor = start;
  for (let w = 0; w < 6; w++) {
    const row: CalendarCell[] = [];
    for (let d = 0; d < 7; d++) {
      const dt = parseKey(cursor);
      row.push({
        date: cursor,
        inMonth: dt.getMonth() === month,
        day: activity[cursor] ?? null,
        isToday: cursor === today,
        isFuture: daysBetween(today, cursor) > 0,
      });
      cursor = addDays(cursor, 1);
    }
    if (w >= 4 && !row.some((c) => c.inMonth)) break;
    weeks.push(row);
  }
  return weeks;
}
