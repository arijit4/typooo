import { addDays, parseKey } from "@/core/date";
import type { Activity } from "@/core/types";

/** Minutes typed on each of the last seven days, with the daily goal as a reference line. */
export function WeekChart({ activity, today, goalMinutes }: { activity: Activity; today: string; goalMinutes: number }) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    const minutes = (activity[date]?.seconds ?? 0) / 60;
    const weekday = parseKey(date).toLocaleDateString([], { weekday: "short" });
    const shown = minutes > 0 && minutes < 1 ? "<1" : String(Math.round(minutes));
    return { date, minutes, weekday, shown };
  });
  const max = Math.max(goalMinutes, ...days.map((d) => d.minutes)) * 1.15;

  return (
    <div>
      <div className="relative flex h-40 items-end border-b border-border">
        <div aria-hidden="true" className="absolute inset-x-0 border-t border-dashed border-muted/60" style={{ bottom: `${(goalMinutes / max) * 100}%` }}>
          <span className="absolute right-0 -top-5 text-xs text-muted">Goal {goalMinutes} min</span>
        </div>
        {days.map((d) => (
          <div key={d.date} className="group relative flex h-full flex-1 items-end justify-center" title={`${d.weekday}: ${d.shown} min`}>
            <div className="relative w-6 rounded-t bg-accent transition group-hover:brightness-110" style={{ height: `${(d.minutes / max) * 100}%` }}>
              {d.minutes > 0 && (
                <span className={`absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-semibold tabular-nums ${d.date === today ? "" : "opacity-0 group-hover:opacity-100"}`}>
                  {d.shown}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex text-xs text-muted" aria-hidden="true">
        {days.map((d) => (
          <span key={d.date} className={`flex-1 text-center ${d.date === today ? "font-semibold text-fg" : ""}`}>
            {d.weekday}
          </span>
        ))}
      </div>
      <ul className="sr-only">
        {days.map((d) => (
          <li key={d.date}>
            {d.weekday}: {d.shown} minutes
          </li>
        ))}
      </ul>
    </div>
  );
}
