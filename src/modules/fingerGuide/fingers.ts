import type { FingerId, FingerType, KeyboardLayout, KeyLocation } from "./types";

const modules = import.meta.glob<{ default: KeyboardLayout }>("./layouts/*.ts", { eager: true });

export const LAYOUTS: KeyboardLayout[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order);

export const getLayout = (id: string): KeyboardLayout => LAYOUTS.find((l) => l.id === id) ?? LAYOUTS[0];

export const FINGER_NAMES: Record<FingerId, string> = {
  lp: "Left pinky",
  lr: "Left ring finger",
  lm: "Left middle finger",
  li: "Left index finger",
  lt: "Left thumb",
  rt: "Right thumb",
  ri: "Right index finger",
  rm: "Right middle finger",
  rr: "Right ring finger",
  rp: "Right pinky",
};

export const fingerType = (f: FingerId): FingerType =>
  ({ p: "pinky", r: "ring", m: "middle", i: "index", t: "thumb" } as const)[f[1] as "p" | "r" | "m" | "i" | "t"];

/** Which finger presses each column, per row. Position based, so it holds for any layout. */
const FINGER_GRID: FingerId[][] = [
  ["lp", "lp", "lr", "lm", "li", "li", "ri", "ri", "rm", "rr", "rp", "rp", "rp"],
  ["lp", "lr", "lm", "li", "li", "ri", "ri", "rm", "rr", "rp", "rp", "rp", "rp"],
  ["lp", "lr", "lm", "li", "li", "ri", "ri", "rm", "rr", "rp", "rp"],
  ["lp", "lr", "lm", "li", "li", "ri", "ri", "rm", "rr", "rp"],
];

export const fingerAt = (row: number, col: number): FingerId => FINGER_GRID[row][col];
export const keyIdAt = (row: number, col: number) => `r${row}c${col}`;

/** Fixed (non-letter) keys and the finger that presses them. */
export const SPECIAL_KEYS: Record<string, FingerId> = {
  tab: "lp",
  caps: "lp",
  shiftL: "lp",
  backspace: "rp",
  enter: "rp",
  shiftR: "rp",
  space: "rt",
};

const cache = new Map<string, Map<string, KeyLocation>>();

function lookupFor(layout: KeyboardLayout): Map<string, KeyLocation> {
  let m = cache.get(layout.id);
  if (m) return m;
  m = new Map();
  layout.rows.forEach((row, r) => {
    [...row.base].forEach((ch, c) => {
      m!.set(ch, { keyId: keyIdAt(r, c), finger: fingerAt(r, c), shift: false });
    });
    [...row.shift].forEach((ch, c) => {
      const finger = fingerAt(r, c);
      const left = finger.startsWith("l");
      if (!m!.has(ch))
        m!.set(ch, {
          keyId: keyIdAt(r, c),
          finger,
          shift: true,
          shiftFinger: left ? "rp" : "lp",
          shiftKeyId: left ? "shiftR" : "shiftL",
        });
    });
  });
  m.set(" ", { keyId: "space", finger: "rt", shift: false });
  m.set("\n", { keyId: "enter", finger: "rp", shift: false });
  m.set("\t", { keyId: "tab", finger: "lp", shift: false });
  cache.set(layout.id, m);
  return m;
}

export function locateChar(layout: KeyboardLayout, ch: string | null | undefined): KeyLocation | null {
  if (!ch) return null;
  return lookupFor(layout).get(ch) ?? null;
}

/** keyId -> characters printed on it (base then shifted) */
export function keyIdForChar(layout: KeyboardLayout, ch: string): string | null {
  return locateChar(layout, ch)?.keyId ?? null;
}
