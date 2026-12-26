import { describe, expect, it } from "vitest";
import { generateText, normalizeCustom } from "./generator";

describe("generateText", () => {
  it("is deterministic for a given seed", () => {
    const a = generateText({ kind: "words", count: 20, seed: 5 });
    const b = generateText({ kind: "words", count: 20, seed: 5 });
    const c = generateText({ kind: "words", count: 20, seed: 6 });
    expect(a).toBe(b);
    expect(a).not.toBe(c);
  });

  it("produces the requested number of words", () => {
    expect(generateText({ kind: "words", count: 30, seed: 1 }).split(" ")).toHaveLength(30);
  });

  it("respects the charset for words and drills", () => {
    const home = "asdfghjkl";
    const t = generateText({ kind: "words", count: 40, charset: home, wordLen: [2, 5], seed: 3 });
    expect(t.replace(/ /g, "")).toMatch(/^[asdfghjkl]+$/);
    const d = generateText({ kind: "drill", count: 30, charset: "asdfjkl;", seed: 3 });
    expect(d.replace(/ /g, "")).toMatch(/^[asdfjkl;]+$/);
  });

  it("requires the configured number of focused letters in generated words", () => {
    const focus = "zxcvbnm";
    const t = generateText({
      kind: "words",
      charset: "abcdefghijklmnopqrstuvwxyz",
      focus,
      focusMin: 2,
      wordLen: [3, 6],
      count: 40,
      seed: 3,
    });
    expect(t.split(" ").every((word) => [...word].filter((c) => focus.includes(c)).length >= 2)).toBe(true);
  });

  it("uses only the configured punctuation marks", () => {
    const t = generateText({
      kind: "words",
      charset: "abcdefghijklmnopqrstuvwxyz",
      wordLen: [4, 8],
      punctuation: 1,
      punctuationChars: ",.",
      count: 20,
      seed: 3,
    });
    expect(t.replace(/[a-z ]/g, "")).toMatch(/^[,.]+$/);
  });

  it("emphasises focus keys in drills", () => {
    const d = generateText({ kind: "drill", count: 30, charset: "asdfghjkl", focus: "gh", seed: 9 });
    for (const tok of d.split(" ")) expect(/[gh]/.test(tok)).toBe(true);
  });

  it("generates numbers", () => {
    const t = generateText({ kind: "numbers", count: 10, wordLen: [2, 3], seed: 2 });
    expect(t.split(" ")).toHaveLength(10);
  });

  it("generates quotes with at least 25 words", () => {
    for (let seed = 1; seed <= 25; seed++) {
      const quote = generateText({ kind: "quote", seed });
      expect(quote).toMatch(/^".+"$/);
      expect(quote.slice(1, -1).trim().split(/\s+/).length).toBeGreaterThanOrEqual(25);
    }
  });

  it("emits code with indentation intact", () => {
    const t = generateText({ kind: "code", lang: "python", seed: 4 });
    expect(t).toContain("\n");
    expect(/\n {4}\S/.test(t)).toBe(true);
  });

  it("builds weak-key revision text containing the weak letters", () => {
    const t = generateText({ kind: "weak", keys: "zq", count: 20, seed: 1 });
    expect(t.split(" ").every((w) => /[zq]/.test(w))).toBe(true);
  });
});

describe("normalizeCustom", () => {
  it("normalises smart punctuation and line endings", () => {
    expect(normalizeCustom("\u201CHi\u201D \u2014 it\u2019s ok\r\nnext   \n\n\n\nend ")).toBe('"Hi" - it\'s ok\nnext\n\nend');
  });
});
