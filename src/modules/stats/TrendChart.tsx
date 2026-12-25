import type { SessionRecord } from "@/core/types";

/** Dual-line SVG chart: WPM (left axis) and accuracy (right axis). */
export function TrendChart({ history }: { history: SessionRecord[] }) {
  const data = history.slice(-40);
  if (data.length < 2) {
    return <p className="py-10 text-center text-sm text-muted">Finish two or more sessions to see your trend.</p>;
  }
  const W = 720;
  const H = 220;
  const pad = { l: 38, r: 40, t: 14, b: 26 };
  const maxW = Math.max(20, ...data.map((d) => d.wpm)) * 1.12;
  const minA = Math.min(100, Math.max(0, Math.floor(Math.min(...data.map((d) => d.accuracy)) / 10) * 10 - 10));
  const x = (i: number) => pad.l + (i / (data.length - 1)) * (W - pad.l - pad.r);
  const yW = (v: number) => pad.t + (1 - v / maxW) * (H - pad.t - pad.b);
  const yA = (v: number) => pad.t + (1 - (v - minA) / (100 - minA)) * (H - pad.t - pad.b);
  const path = (f: (d: SessionRecord) => number) => data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${f(d).toFixed(1)}`).join(" ");
  const ticksW = [0, 0.5, 1].map((f) => Math.round(maxW * f));
  const ticksA = [minA, Math.round((minA + 100) / 2), 100];
  const first = data[0].wpm;
  const last = data[data.length - 1].wpm;
  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-accent" /> WPM
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-ok" /> Accuracy %
        </span>
        <span className="ml-auto">Last {data.length} sessions</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`WPM trend from ${first} to ${last} over the last ${data.length} sessions`}>
        {ticksW.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={yW(t)} y2={yW(t)} stroke="var(--border)" strokeDasharray="3 4" />
            <text x={pad.l - 7} y={yW(t) + 4} textAnchor="end" fontSize="11" fill="var(--accent)">
              {t}
            </text>
          </g>
        ))}
        {ticksA.map((t) => (
          <text key={t} x={W - pad.r + 7} y={yA(t) + 4} fontSize="11" fill="var(--ok)">
            {t}
          </text>
        ))}
        <path d={path((d) => yA(d.accuracy))} fill="none" stroke="var(--ok)" strokeWidth={2} strokeLinejoin="round" opacity={0.9} />
        <path d={path((d) => yW(d.wpm))} fill="none" stroke="var(--accent)" strokeWidth={2.5} strokeLinejoin="round" />
        {data.map((d, i) => (
          <circle key={d.id} cx={x(i)} cy={yW(d.wpm)} r={3.2} fill="var(--accent)">
            <title>{`${new Date(d.at).toLocaleDateString()}: ${d.wpm} WPM, ${d.accuracy}% (${d.label})`}</title>
          </circle>
        ))}
      </svg>
    </div>
  );
}
