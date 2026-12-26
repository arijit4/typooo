import { describe, expect, it } from "vitest";
import { getLayout, LAYOUTS, locateChar } from "./fingers";

describe("finger map", () => {
  const qwerty = getLayout("qwerty");

  it("registers layouts from data files", () => {
    expect(LAYOUTS.map((l) => l.id)).toEqual(["qwerty", "dvorak", "colemak"]);
  });

  it("maps home row keys to the expected fingers", () => {
    expect(locateChar(qwerty, "a")?.finger).toBe("lp");
    expect(locateChar(qwerty, "f")?.finger).toBe("li");
    expect(locateChar(qwerty, "j")?.finger).toBe("ri");
    expect(locateChar(qwerty, ";")?.finger).toBe("rp");
  });

  it("maps R to the left index finger", () => {
    expect(locateChar(qwerty, "r")?.finger).toBe("li");
    expect(locateChar(qwerty, "R")).toMatchObject({ finger: "li", shift: true, shiftFinger: "rp", shiftKeyId: "shiftR" });
  });

  it("uses the opposite hand for Shift", () => {
    expect(locateChar(qwerty, "A")).toMatchObject({ finger: "lp", shift: true, shiftFinger: "rp", shiftKeyId: "shiftR" });
    expect(locateChar(qwerty, "P")).toMatchObject({ finger: "rp", shiftFinger: "lp", shiftKeyId: "shiftL" });
  });

  it("handles space and newline and unknown chars", () => {
    expect(locateChar(qwerty, " ")?.finger).toBe("rt");
    expect(locateChar(qwerty, "\n")?.keyId).toBe("enter");
    expect(locateChar(qwerty, "\u00e9")).toBeNull();
  });

  it("is layout aware", () => {
    expect(locateChar(getLayout("dvorak"), "a")?.keyId).toBe("r2c0");
    expect(locateChar(getLayout("dvorak"), "n")?.finger).toBe("rr");
    expect(locateChar(getLayout("dvorak"), "s")?.finger).toBe("rp");
    expect(locateChar(getLayout("colemak"), "r")?.keyId).toBe("r2c1");
  });

  it("every layout row has a finger for every key", () => {
    for (const l of LAYOUTS) {
      l.rows.forEach((row, r) => {
        expect(row.base.length).toBe(row.shift.length);
        for (let c = 0; c < row.base.length; c++) expect(locateChar(l, row.base[c])).not.toBeNull();
        void r;
      });
    }
  });
});
