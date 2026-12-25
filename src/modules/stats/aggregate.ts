import type { Activity, KeyStats, SessionRecord } from "@/core/types";
import { locateChar } from "@/modules/fingerGuide/fingers";
import type { KeyboardLayout } from "@/modules/fingerGuide/types";

export interface WeakKey {
  key: string;
  missRate: number;
  avgMs: number;
  samples: number;
  score: number;
}

const MIN_SAMPLES = 6;

/** Ranks keys by error rate and slowness. Needs a minimum number of samples. */
export function weakKeys(stats: KeyStats, limit = 5): WeakKey[] {
  const entries = Object.entries(stats).filter(([k, s]) => k.trim() !== "" && s.hits + s.misses >= MIN_SAMPLES);
  const latencies = entries.filter(([, s]) => s.timed > 0).map(([, s]) => s.ms / s.timed).sort((a, b) => a - b);
  const median = latencies.length ? latencies[Math.floor(latencies.length / 2)] : 0;
  const ranked = entries.map(([key, s]) => {
    const missRate = s.misses / (s.hits + s.misses);
    const avgMs = s.timed ? s.ms / s.timed : 0;
    const slow = median > 0 && avgMs > 0 ? Math.max(0, avgMs / median - 1) : 0;
    return { key, missRate, avgMs, samples: s.hits + s.misses, score: missRate * 100 + slow * 8 };
  });
  return ranked
    .filter((k) => k.score > 3)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export function mergeKeyStats(base: KeyStats, add: KeyStats): KeyStats {
  const out: KeyStats = { ...base };
  for (const [k, s] of Object.entries(add)) {
    const p = out[k] ?? { hits: 0, misses: 0, ms: 0, timed: 0 };
    out[k] = { hits: p.hits + s.hits, misses: p.misses + s.misses, ms: p.ms + s.ms, timed: p.timed + s.timed };
  }
  return out;
}

export type HeatMetric = "errors" | "speed";

/** Maps physical key ids to 0..1 intensity (1 = worst). */
export function keyHeat(stats: KeyStats, layout: KeyboardLayout, metric: HeatMetric): Record<string, number> {
  const acc: Record<string, { hits: number; misses: number; ms: number; timed: number }> = {};
  for (const [ch, s] of Object.entries(stats)) {
    const loc = locateChar(layout, ch);
    if (!loc) continue;
    const a = (acc[loc.keyId] ??= { hits: 0, misses: 0, ms: 0, timed: 0 });
    a.hits += s.hits;
    a.misses += s.misses;
    a.ms += s.ms;
    a.timed += s.timed;
  }
  const out: Record<string, number> = {};
  if (metric === "errors") {
    for (const [id, a] of Object.entries(acc)) {
      const total = a.hits + a.misses;
      if (total >= 3) out[id] = Math.min(1, a.misses / total / 0.2);
    }
  } else {
    const avgs = Object.entries(acc)
      .filter(([, a]) => a.timed >= 3)
      .map(([id, a]) => [id, a.ms / a.timed] as const);
    if (avgs.length) {
      const vals = avgs.map(([, v]) => v);
      const min = Math.min(...vals);
      const max = Math.max(...vals);
      for (const [id, v] of avgs) out[id] = max === min ? 0 : (v - min) / (max - min);
    }
  }
  return out;
}

export interface Overview {
  sessions: number;
  bestWpm: number;
  avgWpm: number;
  avgAccuracy: number;
  recentAvgWpm: number;
  totalSeconds: number;
  totalChars: number;
}

export function overview(history: SessionRecord[], activity: Activity): Overview {
  const n = history.length;
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
  const recent = history.slice(-10);
  const days = Object.values(activity);
  return {
    sessions: n,
    bestWpm: n ? Math.max(...history.map((h) => h.wpm)) : 0,
    avgWpm: avg(history.map((h) => h.wpm)),
    avgAccuracy: avg(history.map((h) => h.accuracy)),
    recentAvgWpm: avg(recent.map((h) => h.wpm)),
    totalSeconds: days.reduce((s, d) => s + d.seconds, 0),
    totalChars: days.reduce((s, d) => s + d.chars, 0),
  };
}

export const HISTORY_LIMIT = 300;
