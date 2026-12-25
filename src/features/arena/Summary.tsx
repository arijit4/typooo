import type { ReactNode } from "react";
import type { Outcome, SessionResult } from "@/core/types";
import { Icon } from "@/app/icons";
import { Stat } from "@/app/ui";

function fmtTime(ms: number) {
  const s = Math.round(ms / 1000);
  return s >= 60 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s` : `${s}s`;
}

function WpmChart({ series, errors }: { series: number[]; errors: number[] }) {
  const W = 640;
  const H = 150;
  const pad = { l: 34, r: 10, t: 10, b: 22 };
  const pts = series.length === 1 ? [series[0], series[0]] : series;
  const max = Math.max(10, ...pts) * 1.15;
  const x = (i: number) => pad.l + (i / (pts.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = pts.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${x(pts.length - 1)} ${H - pad.b} L${x(0)} ${H - pad.b} Z`;
  const grid = [0, 0.5, 1].map((f) => Math.round(max * f));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Words per minute over time, ending at ${series[series.length - 1]}`}>
      {grid.map((g) => (
        <g key={g}>
          <line x1={pad.l} x2={W - pad.r} y1={y(g)} y2={y(g)} stroke="var(--border)" strokeDasharray="3 4" />
          <text x={pad.l - 6} y={y(g) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">
            {g}
          </text>
        </g>
      ))}
      <path d={area} fill="var(--accent)" opacity={0.12} />
      <path d={line} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
      {errors.map((e, i) =>
        e > 0 ? (
          <circle key={i} cx={x(Math.min(i, pts.length - 1))} cy={H - pad.b - 7} r={3 + Math.min(e, 4)} fill="var(--error)" opacity={0.8}>
            <title>{`${e} error${e > 1 ? "s" : ""} in second ${i + 1}`}</title>
          </circle>
        ) : null,
      )}
      <text x={pad.l} y={H - 5} fontSize="11" fill="var(--muted)">
        0s
      </text>
      <text x={W - pad.r} y={H - 5} fontSize="11" fill="var(--muted)" textAnchor="end">
        {pts.length}s
      </text>
    </svg>
  );
}

export function Summary({ result, outcome, actions }: { result: SessionResult; outcome: Outcome | null; actions: ReactNode }) {
  const trouble = Object.entries(result.keyStats)
    .filter(([k, s]) => s.misses > 0 && k.trim() !== "")
    .sort((a, b) => b[1].misses - a[1].misses)
    .slice(0, 6);
  const passed = outcome?.passed;
  return (
    <div className="rise rounded-2xl border border-border bg-surface p-5 sm:p-7" aria-labelledby="summary-title">
      <div role="status" className="sr-only">
        Session finished. {result.wpm} words per minute, {result.accuracy} percent accuracy, {result.errors} errors.
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="summary-title" className="text-lg font-semibold">
          Session summary
        </h2>
        {passed !== null && passed !== undefined && (
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-medium ${
              passed ? "border-ok/40 bg-ok/10 text-ok" : "border-error/40 bg-error/10 text-error"
            }`}
          >
            <Icon name={passed ? "check" : "target"} size={16} />
            {passed ? "Target met" : "Target not met"}
          </span>
        )}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-5">
        <Stat label="WPM" value={result.wpm} tone="accent" />
        <Stat label="Accuracy" value={result.accuracy} unit="%" />
        <Stat label="Errors" value={result.errors} tone={result.errors ? "error" : undefined} />
        <Stat label="Raw WPM" value={result.rawWpm} />
        <Stat label="Time" value={fmtTime(result.durationMs)} />
      </div>

      {outcome?.targets && (
        <p className="mt-4 text-sm text-muted">
          Target: {outcome.targets.wpm} WPM at {outcome.targets.accuracy}% accuracy or better.
          {passed === false && result.accuracy < outcome.targets.accuracy && " Slow down a little and aim for clean keystrokes."}
          {passed === false && result.accuracy >= outcome.targets.accuracy && " Accuracy is good, now push the pace slightly."}
        </p>
      )}

      {outcome && outcome.messages.length > 0 && (
        <ul className="mt-3 space-y-1">
          {outcome.messages.map((m) => (
            <li key={m} className="flex items-center gap-2 text-sm text-ok">
              <Icon name="check" size={16} />
              {m}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 rounded-xl border border-border bg-bg p-3">
        <WpmChart series={result.series} errors={result.errorSeries} />
      </div>

      {trouble.length > 0 && (
        <div className="mt-5">
          <div className="text-xs font-medium tracking-wide text-muted uppercase">Keys to watch</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {trouble.map(([k, s]) => (
              <span key={k} className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-2.5 py-1 text-sm">
                <kbd className="font-mono font-semibold">{k === "\n" ? "Enter" : k}</kbd>
                <span className="text-xs text-error">{s.misses} miss{s.misses > 1 ? "es" : ""}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-7 flex flex-wrap items-center gap-2">{actions}</div>
    </div>
  );
}
