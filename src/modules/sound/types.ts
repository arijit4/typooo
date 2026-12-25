/** A sound pack is pure data: layers of noise/tone bursts synthesised at runtime. */
export interface Layer {
  kind: "noise" | "tone";
  gain: number;
  /** exponential decay time constant, seconds */
  decay: number;
  /** start offset, seconds */
  delay?: number;
  attack?: number;
  freq?: number;
  /** tone pitch sweeps from freq down to freqEnd */
  freqEnd?: number;
  wave?: "sine" | "triangle" | "square";
  /** low-pass / high-pass cutoff (Hz) */
  lp?: number;
  hp?: number;
}

export interface Voicing {
  pitch: number;
  gain: number;
}

export interface SoundPack {
  id: string;
  name: string;
  description: string;
  order: number;
  down: Layer[];
  up?: Layer[];
  /** random pitch variation, 0.05 = +-2.5% */
  variance?: number;
  space?: Voicing;
  enter?: Voicing;
  back?: Voicing;
}

export type SoundKind = "key" | "space" | "enter" | "back" | "error" | "up";
