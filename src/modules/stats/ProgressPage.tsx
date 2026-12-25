import { useMemo, useState } from "react";
import { Icon } from "@/app/icons";
import { useStore } from "@/app/store";
import { Card, PageHeader, ProgressBar, Segmented, Stat } from "@/app/ui";
import { getLayout } from "@/modules/fingerGuide/fingers";
import { Keyboard } from "@/modules/fingerGuide/Keyboard";
import { StreakCalendar } from "@/modules/streak/Calendar";
import { keyHeat, overview, weakKeys, type HeatMetric } from "./aggregate";
import { TrendChart } from "./TrendChart";

function fmtDuration(sec: number) {
  if (sec < 60) return `${sec}s`;
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}m`;
}

export function ProgressPage() {
  const { data, settings, streak, today } = useStore();
  const [metric, setMetric] = useState<HeatMetric>("errors");
  const layout = getLayout(settings.keyboardLayout);
  const ov = useMemo(() => overview(data.history, data.activity), [data.history, data.activity]);
  const heat = useMemo(() => keyHeat(data.keyStats, layout, metric), [data.keyStats, layout, metric]);
  const weak = useMemo(() => weakKeys(data.keyStats, 6), [data.keyStats]);
  const goalSec = settings.dailyGoalMinutes * 60;
  const recent = data.history.slice(-8).reverse();
  const hasHeat = Object.keys(heat).length > 0;

  return (
    <div className="space-y-6">
      <PageHeader title="Progress" subtitle="Trends, streaks and the keys that need attention." />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/12 text-accent">
              <Icon name="flame" size={24} />
            </span>
            <Stat label="Current streak" value={streak.current} unit={streak.current === 1 ? "day" : "days"} />
          </div>
          {streak.atRisk && <p className="mt-3 text-xs text-muted">Reach today's goal to keep your streak alive.</p>}
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/12 text-accent">
              <Icon name="trophy" size={24} />
            </span>
            <Stat label="Best streak" value={streak.best} unit={streak.best === 1 ? "day" : "days"} />
          </div>
        </Card>
        <Card>
          <div className="flex items-end justify-between">
            <Stat label="Today" value={Math.floor(streak.todaySeconds / 60)} unit={`/ ${settings.dailyGoalMinutes} min`} tone={streak.todayMet ? "ok" : undefined} />
            {streak.todayMet && <Icon name="check" className="mb-2 text-ok" />}
          </div>
          <ProgressBar className="mt-3" value={(streak.todaySeconds / goalSec) * 100} label="Daily goal progress" />
        </Card>
      </div>

      <Card>
        <div className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-6">
          <Stat label="Sessions" value={ov.sessions} />
          <Stat label="Best WPM" value={Math.round(ov.bestWpm)} tone="accent" />
          <Stat label="Recent WPM" value={Math.round(ov.recentAvgWpm)} />
          <Stat label="Avg accuracy" value={ov.sessions ? ov.avgAccuracy.toFixed(1) : 0} unit="%" />
          <Stat label="Time typed" value={fmtDuration(ov.totalSeconds)} />
          <Stat label="Characters" value={ov.totalChars.toLocaleString()} />
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 font-semibold">WPM and accuracy trend</h2>
        <TrendChart history={data.history} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card>
          <h2 className="mb-3 font-semibold">Streak calendar</h2>
          <StreakCalendar activity={data.activity} today={today} />
        </Card>
        <Card>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Weak-key heatmap</h2>
            <Segmented
              size="sm"
              label="Heatmap metric"
              value={metric}
              onChange={setMetric}
              options={[
                { value: "errors", label: "Errors" },
                { value: "speed", label: "Slowness" },
              ]}
            />
          </div>
          {hasHeat ? (
            <>
              <Keyboard layout={layout} heat={heat} />
              <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                <span>Fine</span>
                <span className="h-2 flex-1 rounded-full" style={{ background: "linear-gradient(90deg, var(--surface-2), var(--error))" }} aria-hidden="true" />
                <span>{metric === "errors" ? "Many errors" : "Slowest"}</span>
              </div>
            </>
          ) : (
            <p className="py-10 text-center text-sm text-muted">Type a few sessions and your trouble keys will light up here.</p>
          )}
          {weak.length > 0 && (
            <div className="mt-4 border-t border-border pt-4">
              <div className="text-xs font-medium tracking-wide text-muted uppercase">Needs work</div>
              <ul className="mt-2 flex flex-wrap gap-2">
                {weak.map((w) => (
                  <li key={w.key} className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-sm">
                    <kbd className="font-mono font-semibold">{w.key}</kbd>
                    <span className="text-xs text-muted">
                      {Math.round(w.missRate * 100)}% miss{w.avgMs ? `, ${Math.round(w.avgMs)} ms` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 font-semibold">Recent sessions</h2>
        {recent.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">No sessions yet. Head to Practice to start.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs tracking-wide text-muted uppercase">
                  <th className="pb-2 font-medium">When</th>
                  <th className="pb-2 font-medium">Mode</th>
                  <th className="pb-2 text-right font-medium">WPM</th>
                  <th className="pb-2 text-right font-medium">Accuracy</th>
                  <th className="pb-2 text-right font-medium">Errors</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.id} className="border-t border-border">
                    <td className="py-2 text-muted">{new Date(r.at).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</td>
                    <td className="py-2 capitalize">{r.label}</td>
                    <td className="py-2 text-right font-medium tabular-nums">{r.wpm}</td>
                    <td className="py-2 text-right tabular-nums">{r.accuracy}%</td>
                    <td className="py-2 text-right tabular-nums">{r.errors}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
