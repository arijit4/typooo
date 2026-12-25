import type { SoundPack } from "../types";

const pack: SoundPack = {
  id: "thock",
  name: "Thock",
  description: "Deep, creamy and full, like a lubed custom board.",
  order: 4,
  variance: 0.06,
  space: { pitch: 0.7, gain: 1.1 },
  down: [
    { kind: "tone", freq: 160, freqEnd: 85, gain: 1, decay: 0.06 },
    { kind: "tone", freq: 310, freqEnd: 200, gain: 0.4, decay: 0.025 },
    { kind: "noise", gain: 0.25, decay: 0.008, lp: 1900, hp: 100 },
  ],
  up: [{ kind: "tone", freq: 420, gain: 0.1, decay: 0.012 }],
};
export default pack;
