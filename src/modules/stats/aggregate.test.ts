import { describe, expect, it } from "vitest";
import { getLayout } from "@/modules/fingerGuide/fingers";
import { keyHeat, mergeKeyStats, weakKeys } from "./aggregate";

const st = (hits: number, misses: number, ms = 200, timed = hits) => ({ hits, misses, ms: ms * timed, timed });

describe("weakKeys", () => {
  it("ranks error-prone keys first and ignores low sample counts", () => {
    const w = weakKeys({ a: st(50, 1), q: st(10, 5), z: st(2, 2), " ": st(10, 10) });
    expect(w[0].key).toBe("q");
    expect(w.some((k) => k.key === "z")).toBe(false);
    expect(w.some((k) => k.key === " ")).toBe(false);
  });

  it("flags unusually slow keys", () => {
    const w = weakKeys({ a: st(40, 0, 150), s: st(40, 0, 160), d: st(40, 0, 155), p: st(40, 0, 600) });
    expect(w[0].key).toBe("p");
  });

  it("returns nothing when the user has no weaknesses", () => {
    expect(weakKeys({ a: st(40, 0), s: st(40, 0) })).toEqual([]);
  });
});

describe("mergeKeyStats / keyHeat", () => {
  it("adds counters", () => {
    const m = mergeKeyStats({ a: st(1, 1) }, { a: st(2, 0), b: st(1, 0) });
    expect(m.a.hits).toBe(3);
    expect(m.a.misses).toBe(1);
    expect(m.b.hits).toBe(1);
  });

  it("maps characters (including shifted) to physical keys", () => {
    const heat = keyHeat({ a: st(10, 0), A: st(5, 5) }, getLayout("qwerty"), "errors");
    expect(heat["r2c0"]).toBeGreaterThan(0.5);
  });
});
