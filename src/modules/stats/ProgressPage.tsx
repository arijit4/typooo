import { useMemo, useState } from "react";
import { Icon } from "@/app/icons";
import { useStore } from "@/app/store";
import { Card, ProgressBar, Segmented, Stat } from "@/app/ui";
import { getLayout } from "@/modules/fingerGuide/fingers";
import { Keyboard } from "@/modules/fingerGuide/Keyboard";
import { StreakCalendar } from "@/modules/streak/Calendar";
import { keyHeat, overview, weakKeys, type HeatMetric } from "./aggregate";
import { TrendChart } from "./TrendChart";
import { WeekChart } from "./WeekChart";

function fmtDuration(sec: number) {
  if (sec < 60) return `${sec}s`;
  const m = Math.round(sec / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)}h ${m % 60}m`;
}

function Heading({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-4">
      <h2 className="display text-lg font-bold">{title}</h2>
      {hint && <p className="text-sm text-muted">{hint}</p>}
    </div>
  );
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

  const tiles = [
    { label: "Best WPM", value: Math.round(ov.bestWpm), tone: "accent" as const },
    { label: "Recent WPM", value: Math.round(ov.recentAvgWpm) },
    { label: "Avg accuracy", value: ov.sessions ? ov.avgAccuracy.toFixed(1) : 0, unit: "%" },
    { label: "Sessions", value: ov.sessions },
    { label: "Time typed", value: fmtDuration(ov.totalSeconds) },
    { label: "Characters", value: ov.totalChars.toLocaleString() },
  ];

  return (
    <div className="space-y-5">
      <h1 className="display text-3xl font-bold">Progress</h1>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section className="panel flex flex-col justify-between gap-6 p-6 sm:p-7" aria-label="Streak and daily goal">
          <div>
            <div className="eyebrow">Current streak</div>
            <div className="mt-2 flex items-center gap-4">
              <Icon name="flame" size={48} className={streak.current > 0 ? "text-accent" : "text-muted"} />
              <span className="display text-6xl font-bold tabular-nums">{streak.current}</span>
              <span className="text-muted">{streak.current === 1 ? "day" : "days"}</span>
            </div>
            <p className="mt-3 flex items-center gap-2 text-sm text-muted">
              <Icon name="trophy" size={16} /> Best: {streak.best} {streak.best === 1 ? "day" : "days"}
            </p>
          </div>
          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-semibold">Today</span>
              <span className={streak.todayMet ? "font-semibold text-ok" : "text-muted"}>
                {Math.floor(streak.todaySeconds / 60)} / {settings.dailyGoalMinutes} min{streak.todayMet ? " · goal met" : ""}
              </span>
            </div>
            <ProgressBar className="!h-3" value={(streak.todaySeconds / goalSec) * 100} label="Daily goal progress" />
            {streak.atRisk && <p className="mt-2 text-xs text-muted">Reach today's goal to keep your streak alive.</p>}
          </div>
        </section>
        <Card>
          <Heading title="Last 7 days" hint="Minutes typed each day" />
          <WeekChart activity={data.activity} today={today} goalMinutes={settings.dailyGoalMinutes} />
        </Card>
      </div>

      {data.history.length === 0 ? (
        <Card className="py-12 text-center">
          <Icon name="chart" size={40} className="mx-auto text-accent" />
          <h2 className="display mt-4 text-xl font-bold">No sessions yet</h2>
          <p className="mt-1 text-sm text-muted">Finish one and your speed, accuracy and trouble keys will show up here.</p>
          <a href="#/practice" className="keycap keycap-accent mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-5 text-sm font-semibold text-accent-fg">
            <Icon name="play" size={17} /> Start practising
          </a>
        </Card>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {tiles.map((t) => (
              <li key={t.label} className="panel p-4 sm:p-5">
                <Stat label={t.label} value={t.value} unit={t.unit} tone={t.tone} />
              </li>
            ))}
          </ul>

          <Card>
            <Heading title="Speed and accuracy" hint="Your most recent sessions" />
            <TrendChart history={data.history} />
          </Card>

          <Card>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <Heading title="Trouble keys" hint="Where you miss or slow down" />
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
            {weak.length > 0 && (
              <ul className="mb-5 flex flex-wrap gap-2">
                {weak.map((w) => (
                  <li key={w.key} className="inline-flex items-center gap-2 text-sm">
                    <kbd className="kbd">{w.key}</kbd>
                    <span className="mr-2 text-xs text-muted">
                      {Math.round(w.missRate * 100)}% miss{w.avgMs ? `, ${Math.round(w.avgMs)} ms` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {hasHeat ? (
              <div className="mx-auto max-w-3xl">
                <Keyboard layout={layout} heat={heat} />
                <div className="mt-3 flex items-center gap-2 text-xs text-muted">
                  <span>Fine</span>
                  <span className="h-2 flex-1 rounded-full" style={{ background: "linear-gradient(90deg, var(--surface-2), var(--error))" }} aria-hidden="true" />
                  <span>{metric === "errors" ? "Many errors" : "Slowest"}</span>
                </div>
              </div>
            ) : (
              <p className="py-8 text-center text-sm text-muted">Type a few more sessions and your trouble keys will light up here.</p>
            )}
          </Card>

          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
            <Card>
              <Heading title="Streak calendar" />
              <StreakCalendar activity={data.activity} today={today} />
            </Card>
            <Card>
              <Heading title="Recent sessions" />
              <ul className="divide-y divide-border">
                {recent.map((r) => (
                  <li key={r.id} className="flex items-center gap-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold capitalize">{r.label}</span>
                      <span className="block text-xs text-muted">
                        {new Date(r.at).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                        {` · ${r.errors} error${r.errors === 1 ? "" : "s"}`}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="display block text-lg font-bold tabular-nums">{r.wpm} WPM</span>
                      <span className="block text-xs text-muted tabular-nums">{r.accuracy}%</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
