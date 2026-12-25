import { getPack } from "./registry";
import { renderLayers } from "./synth";
import type { SoundKind, SoundPack, Voicing } from "./types";

interface Config {
  enabled: boolean;
  pack: string;
  volume: number; // 0..100
}

interface Rendered {
  down: AudioBuffer;
  up: AudioBuffer | null;
}

const DEFAULT_VOICING: Record<"space" | "enter" | "back" | "error", Voicing> = {
  space: { pitch: 0.75, gain: 1.05 },
  enter: { pitch: 0.85, gain: 1.1 },
  back: { pitch: 0.95, gain: 0.95 },
  error: { pitch: 0.6, gain: 0.8 },
};

/**
 * Low-latency key sound player.
 * - AudioContext with latencyHint "interactive"
 * - Samples are synthesised once per pack into AudioBuffers
 * - play() only creates a BufferSource (no decoding, no allocation of big data)
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private cache = new Map<string, Rendered>();
  private config: Config = { enabled: true, pack: "linear", volume: 50 };

  configure(partial: Partial<Config>): void {
    this.config = { ...this.config, ...partial };
    if (this.master) this.master.gain.value = this.gain();
    if (this.ctx && partial.pack) this.ensureRendered(this.config.pack);
  }

  get enabled(): boolean {
    return this.config.enabled;
  }

  private gain(): number {
    const v = Math.min(100, Math.max(0, this.config.volume)) / 100;
    return v * v * 1.2;
  }

  /** Must be called from a user gesture at least once (keydown/click). */
  unlock(): void {
    if (!this.ctx) {
      const Ctor: typeof AudioContext | undefined =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      try {
        this.ctx = new Ctor({ latencyHint: "interactive" });
      } catch {
        this.ctx = new Ctor();
      }
      this.master = this.ctx.createGain();
      this.master.gain.value = this.gain();
      const comp = this.ctx.createDynamicsCompressor();
      this.master.connect(comp);
      comp.connect(this.ctx.destination);
      this.ensureRendered(this.config.pack);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
  }

  private ensureRendered(packId: string): Rendered | null {
    const ctx = this.ctx;
    if (!ctx) return null;
    const pack: SoundPack = getPack(packId);
    let r = this.cache.get(pack.id);
    if (!r) {
      const toBuffer = (layers: SoundPack["down"]) => {
        const data = renderLayers(layers, ctx.sampleRate);
        const buf = ctx.createBuffer(1, data.length, ctx.sampleRate);
        buf.copyToChannel(data as Float32Array<ArrayBuffer>, 0);
        return buf;
      };
      r = { down: toBuffer(pack.down), up: pack.up ? toBuffer(pack.up) : null };
      this.cache.set(pack.id, r);
    }
    return r;
  }

  play(kind: SoundKind = "key"): void {
    if (!this.config.enabled || this.config.volume <= 0) return;
    if (!this.ctx) this.unlock();
    const ctx = this.ctx;
    if (!ctx || !this.master) return;
    if (ctx.state === "suspended") void ctx.resume();
    const pack = getPack(this.config.pack);
    const r = this.ensureRendered(pack.id);
    if (!r) return;

    let buffer = r.down;
    let pitch = 1;
    let gain = 1;
    if (kind === "up") {
      if (!r.up) return;
      buffer = r.up;
      gain = 0.6;
    } else if (kind !== "key") {
      const v = pack[kind as "space" | "enter" | "back"] ?? DEFAULT_VOICING[kind];
      pitch = v.pitch;
      gain = v.gain;
    }
    const variance = pack.variance ?? 0.05;
    pitch *= 1 + (Math.random() - 0.5) * variance;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = pitch;
    if (gain !== 1) {
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(g);
      g.connect(this.master);
    } else {
      src.connect(this.master);
    }
    src.start();
  }

  /** Short demo used by the settings screen. */
  preview(): void {
    this.unlock();
    this.play("key");
    setTimeout(() => this.play("key"), 110);
    setTimeout(() => this.play("space"), 240);
  }
}

export const sound = new SoundEngine();
