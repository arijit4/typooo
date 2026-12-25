import { useState } from "react";
import type { Activity } from "@/core/types";
import { Icon } from "@/app/icons";
import { monthGrid } from "./streak";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function StreakCalendar({ activity, today }: { activity: Activity; today: string }) {
  const [y0, m0] = today.split("-").map(Number);
  const [cursor, setCursor] = useState({ year: y0, month: m0 - 1 });
  const weeks = monthGrid(cursor.year, cursor.month, activity, today);
  const shift = (d: number) =>
    setCursor((c) => {
      const t = new Date(c.year, c.month + d, 1);
      return { year: t.getFullYear(), month: t.getMonth() };
    });

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold" id="cal-title" aria-live="polite">
          {MONTHS[cursor.month]} {cursor.year}
        </h3>
        <div className="flex gap-1">
          <button type="button" aria-label="Previous month" onClick={() => shift(-1)} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg">
            <Icon name="chevronLeft" size={18} />
          </button>
          <button type="button" aria-label="Next month" onClick={() => shift(1)} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-fg">
            <Icon name="chevronRight" size={18} />
          </button>
        </div>
      </div>
      <table className="w-full table-fixed border-separate border-spacing-1" aria-labelledby="cal-title">
        <thead>
          <tr>
            {WEEKDAYS.map((d) => (
              <th key={d} scope="col" className="pb-1 text-xs font-medium text-muted">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, wi) => (
            <tr key={wi}>
              {week.map((cell) => {
                const mins = cell.day ? Math.round(cell.day.seconds / 60) : 0;
                const met = cell.day?.goalMet;
                const label = `${cell.date}: ${cell.day ? `${mins < 1 ? "under 1" : mins} minute${mins === 1 ? "" : "s"}, ${cell.day.sessions} session${cell.day.sessions === 1 ? "" : "s"}, best ${cell.day.bestWpm} WPM${met ? ", goal met" : ", goal not met"}` : "no practice"}`;
                return (
                  <td key={cell.date} className="p-0">
                    <div
                      role="img"
                      aria-label={label}
                      title={label}
                      className={`grid aspect-square place-items-center rounded-lg text-xs tabular-nums ${
                        !cell.inMonth ? "opacity-30" : ""
                      } ${
                        met
                          ? "bg-accent font-semibold text-accent-fg"
                          : cell.day
                            ? "bg-accent/25 text-fg"
                            : "bg-surface-2 text-muted"
                      } ${cell.isToday ? "ring-2 ring-fg ring-offset-2 ring-offset-surface" : ""}`}
                    >
                      {Number(cell.date.slice(8))}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-accent" /> Goal met
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-accent/25" /> Practiced
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-surface-2" /> None
        </span>
      </div>
    </div>
  );
}
