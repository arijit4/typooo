import type { SoundPack } from "../types";

const pack: SoundPack = {
  id: "tactile",
  name: "Tactile",
  description: "A defined bump followed by a rounded thock.",
  order: 2,
  variance: 0.07,
  down: [
    { kind: "tone", freq: 1300, gain: 0.18, decay: 0.004 },
    { kind: "noise", gain: 0.7, decay: 0.008, lp: 5000, hp: 500 },
    { kind: "tone", freq: 290, freqEnd: 170, gain: 0.75, decay: 0.03, delay: 0.004 },
  ],
  up: [{ kind: "noise", gain: 0.2, decay: 0.004, lp: 5000, hp: 1200 }],
};
export default pack;
