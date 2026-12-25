import type { SoundPack } from "../types";

const pack: SoundPack = {
  id: "clicky",
  name: "Clicky",
  description: "Crisp click-clack like a blue switch.",
  order: 3,
  variance: 0.05,
  down: [
    { kind: "noise", gain: 0.95, decay: 0.003, hp: 2500 },
    { kind: "tone", freq: 3300, gain: 0.3, decay: 0.006 },
    { kind: "noise", gain: 0.65, decay: 0.008, lp: 6500, hp: 1200, delay: 0.012 },
    { kind: "tone", freq: 190, gain: 0.5, decay: 0.03, delay: 0.012 },
  ],
  up: [
    { kind: "noise", gain: 0.5, decay: 0.004, hp: 3000 },
    { kind: "tone", freq: 2600, gain: 0.2, decay: 0.004 },
  ],
};
export default pack;
