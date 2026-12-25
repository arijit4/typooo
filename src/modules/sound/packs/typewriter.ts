import type { SoundPack } from "../types";

const pack: SoundPack = {
  id: "typewriter",
  name: "Typewriter",
  description: "A heavy mechanical strike with a metallic ring.",
  order: 5,
  variance: 0.08,
  enter: { pitch: 0.8, gain: 1.2 },
  down: [
    { kind: "noise", gain: 1, decay: 0.012, lp: 7000, hp: 300 },
    { kind: "tone", freq: 520, freqEnd: 210, gain: 0.6, decay: 0.04, wave: "triangle" },
    { kind: "noise", gain: 0.55, decay: 0.01, hp: 1500, delay: 0.045 },
    { kind: "tone", freq: 2100, gain: 0.08, decay: 0.03, delay: 0.045 },
  ],
  up: [{ kind: "noise", gain: 0.2, decay: 0.006, lp: 3000, hp: 400 }],
};
export default pack;
