import type { SoundPack } from "../types";

const pack: SoundPack = {
  id: "linear",
  name: "Linear",
  description: "Smooth and quiet, a soft bottom-out thud.",
  order: 1,
  variance: 0.06,
  down: [
    { kind: "noise", gain: 0.45, decay: 0.006, lp: 3200, hp: 250 },
    { kind: "tone", freq: 230, freqEnd: 140, gain: 0.85, decay: 0.035 },
    { kind: "tone", freq: 95, gain: 0.5, decay: 0.05 },
  ],
  up: [{ kind: "noise", gain: 0.12, decay: 0.004, lp: 4200, hp: 900 }],
};
export default pack;
