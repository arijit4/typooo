import type { Layer } from "./types";

/**
 * Renders layers into PCM samples ahead of time. Playback then only needs a
 * buffer source node, which is the lowest-latency path in WebAudio.
 */
export function renderLayers(layers: Layer[], sampleRate: number): Float32Array {
  const dur = Math.min(
    0.3,
    layers.reduce((m, l) => Math.max(m, (l.delay ?? 0) + l.decay * 6), 0.02),
  );
  const n = Math.max(1, Math.floor(dur * sampleRate));
  const out = new Float32Array(n);

  for (const l of layers) {
    const start = Math.floor((l.delay ?? 0) * sampleRate);
    const aLp = l.lp ? 1 - Math.exp((-2 * Math.PI * l.lp) / sampleRate) : 1;
    const aHp = l.hp ? 1 - Math.exp((-2 * Math.PI * l.hp) / sampleRate) : 0;
    let lp1 = 0;
    let lp2 = 0;
    let hpState = 0;
    let phase = 0;
    for (let i = start; i < n; i++) {
      const t = (i - start) / sampleRate;
      const attack = l.attack ? Math.min(1, t / l.attack) : Math.min(1, t / 0.0006);
      const env = attack * Math.exp(-t / l.decay);
      let s: number;
      if (l.kind === "noise") {
        s = Math.random() * 2 - 1;
        if (l.hp) {
          hpState += aHp * (s - hpState);
          s -= hpState;
        }
        if (l.lp) {
          lp1 += aLp * (s - lp1);
          lp2 += aLp * (lp1 - lp2);
          s = lp2;
        }
      } else {
        const f0 = l.freq ?? 200;
        const f = l.freqEnd ? l.freqEnd + (f0 - l.freqEnd) * Math.exp(-t / (l.decay * 0.6)) : f0;
        phase += (2 * Math.PI * f) / sampleRate;
        const w = l.wave ?? "sine";
        s = w === "sine" ? Math.sin(phase) : w === "triangle" ? (2 / Math.PI) * Math.asin(Math.sin(phase)) : Math.sin(phase) > 0 ? 0.6 : -0.6;
      }
      out[i] += s * env * l.gain;
    }
  }

  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
  const norm = peak > 0 ? 0.85 / peak : 1;
  for (let i = 0; i < n; i++) out[i] *= norm;
  return out;
}
