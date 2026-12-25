import type { SoundPack } from "./types";

const modules = import.meta.glob<{ default: SoundPack }>("./packs/*.ts", { eager: true });

export const SOUND_PACKS: SoundPack[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order);

export const getPack = (id: string): SoundPack => SOUND_PACKS.find((p) => p.id === id) ?? SOUND_PACKS[0];
