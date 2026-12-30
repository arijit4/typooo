import { createRng, pick, randInt, shuffle, type Rng } from "@/core/rng";
import type { CodeLang, TextRequest } from "@/core/types";
import { PARAGRAPHS, SENTENCES } from "./data/prose";
import { WORDS } from "./data/words";
import type { CodePack } from "./types";

const packModules = import.meta.glob<{ default: CodePack }>("./data/code/*.ts", { eager: true });
export const CODE_PACKS: CodePack[] = Object.values(packModules)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order);

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const SIMPLE_PUNCT = [",", ".", ";", ":", "!", "?"];
const WRAPS: [string, string][] = [
  ['"', '"'],
  ["(", ")"],
  ["'", "'"],
  ["[", "]"],
];

function wordPool(req: TextRequest): string[] {
  const [min, max] = req.wordLen ?? [2, 10];
  const set = req.charset ? new Set(req.charset) : null;
  const ok = (w: string) =>
    w.length >= min &&
    w.length <= max &&
    (!set || [...w].every((c) => set.has(c))) &&
    (!req.initials || req.initials.includes(w[0]));
  let pool = [...(req.extraWords ?? []), ...WORDS].filter(ok);
  pool = [...new Set(pool)];
  if (req.focus) {
    const minFocus = Math.max(1, req.focusMin ?? 1);
    const focused = pool.filter((w) => [...w].filter((c) => req.focus!.includes(c)).length >= minFocus);
    if (focused.length >= 10) pool = focused;
    else {
      const fallback = pool.filter((w) => [...w].some((c) => req.focus!.includes(c)));
      if (fallback.length >= 10) pool = fallback;
    }
  }
  return pool;
}

function drillToken(rng: Rng, chars: string[], focus: string[], len: number): string {
  let out = "";
  for (let i = 0; i < len; i++) out += pick(rng, chars);
  if (focus.length && !focus.some((f) => out.includes(f))) {
    const at = randInt(rng, 0, len - 1);
    out = out.slice(0, at) + pick(rng, focus) + out.slice(at + 1);
  }
  return out;
}

function drill(req: TextRequest, rng: Rng, count: number): string[] {
  const [min, max] = req.wordLen ?? [2, 4];
  const chars = [...(req.charset ?? LETTERS)].filter((c) => c !== " ");
  const focus = [...(req.focus ?? "")].filter((c) => chars.includes(c));
  return Array.from({ length: count }, () => drillToken(rng, chars, focus, randInt(rng, min, max)));
}

/** When `allowed` is given, only its digits and separators (. : $) are used. */
function numberToken(rng: Rng, len: [number, number], allowed?: string): string {
  const can = (c: string) => !allowed || allowed.includes(c);
  let pool = [..."0123456789"].filter(can);
  if (!pool.length) pool = [..."0123456789"];
  const digits = (n: number) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const lead = i === 0 && n > 1 ? pool.filter((d) => d !== "0") : pool;
      s += pick(rng, lead.length ? lead : pool);
    }
    return s;
  };
  const roll = rng();
  if (len[1] >= 3 && roll < 0.12 && can(".")) return `${digits(1)}.${digits(randInt(rng, 1, 2))}`;
  if (len[1] >= 4 && roll >= 0.12 && roll < 0.22 && can(":") && pool.length === 10)
    return `${randInt(rng, 1, 12)}:${String(randInt(rng, 0, 59)).padStart(2, "0")}`;
  if (len[1] >= 4 && roll >= 0.22 && roll < 0.3 && can("$") && can(".")) return `$${digits(randInt(rng, 2, 3))}.${digits(2)}`;
  return digits(randInt(rng, len[0], len[1]));
}

function decorate(rng: Rng, word: string, req: TextRequest): string {
  let w = word;
  if (req.capitals && rng() < req.capitals) w = w[0].toUpperCase() + w.slice(1);
  if (req.punctuation && rng() < req.punctuation) {
    if (req.punctuationChars) {
      w += pick(rng, [...req.punctuationChars]);
    } else {
      const heavy = req.punctuation >= 0.5;
      const r = rng();
      if (heavy && r < 0.2) w = pick(rng, ["#", "@", "&", "$", "%", "*", "+", "=", "~", "^"]) + w;
      else if (heavy && r < 0.3) w = `${w}_${pick(rng, WORDS).slice(0, 4)}`;
      else if (heavy && r < 0.4) w = `${w}-${pick(rng, WORDS).slice(0, 4)}`;
      else if (r < 0.7) w += pick(rng, SIMPLE_PUNCT);
      else {
        const [a, b] = pick(rng, WRAPS);
        w = a + w + b;
      }
    }
  }
  return w;
}

function wordsText(req: TextRequest, rng: Rng): string {
  const count = req.count ?? 25;
  let pool = wordPool(req);
  // Early in the course few real words exist, so pad with short drill tokens.
  const hasFocus = (w: string) => [...w].some((c) => req.focus!.includes(c));
  if (pool.length < 12 || (req.focus && pool.filter(hasFocus).length < 10)) {
    const letters = [...(req.charset ?? LETTERS)].filter((c) => /[a-z]/.test(c)).join("") || LETTERS;
    pool = [...pool, ...drill({ ...req, charset: letters, wordLen: [2, 4] }, rng, 24)];
  }
  const out: string[] = [];
  let prev = "";
  for (let i = 0; i < count; i++) {
    let w = pick(rng, pool);
    for (let tries = 0; tries < 3 && w === prev; tries++) w = pick(rng, pool);
    prev = w;
    if (req.digits && rng() < req.digits) out.push(numberToken(rng, [1, 4], /\d/.test(req.charset ?? "") ? req.charset : undefined));
    else out.push(decorate(rng, w, req));
  }
  return out.join(" ");
}

function weakText(req: TextRequest, rng: Rng): string {
  const count = req.count ?? 25;
  const allowed = req.charset;
  const can = (c: string) => !allowed || allowed.includes(c);
  const keys = [...(req.keys ?? "")].filter((k) => k.trim() && can(k));
  if (keys.length === 0) return wordsText({ ...req, kind: "words" }, rng);
  const letters = [...new Set(keys.map((k) => k.toLowerCase()).filter((k) => /[a-z]/.test(k)))];
  const others = keys.filter((k) => !/[a-z]/i.test(k));
  const base = [...LETTERS].filter(can);
  const fill = base.length ? base : [...LETTERS];
  const known = WORDS.filter((w) => w.length <= 8 && [...w].every(can));
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    if (others.length > 0 && (letters.length === 0 || rng() < 0.35)) {
      const k = pick(rng, others);
      const l = () => pick(rng, fill);
      out.push(pick(rng, [`${k}${l()}${k}`, `${l()}${k}${l()}`, `${k}${k}${l()}`, `${l()}${l()}${k}`]));
      continue;
    }
    const target = pick(rng, letters);
    const preferred = known.filter((w) => w.includes(target));
    let word = preferred.length >= 4 ? pick(rng, preferred) : drillToken(rng, fill, [target], randInt(rng, 3, 5));
    if (allowed && can(word[0].toUpperCase()) && rng() < 0.15) word = word[0].toUpperCase() + word.slice(1);
    out.push(word);
  }
  return out.join(" ");
}

export function normalizeCustom(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u00A0/g, " ")
    .replace(/[^\S\n\t ]/g, " ")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function codeLanguages(): { id: CodeLang; name: string }[] {
  return CODE_PACKS.map((p) => ({ id: p.id as CodeLang, name: p.name }));
}

/** Deterministic text generation: same request + seed gives the same text. */
export function generateText(req: TextRequest): string {
  const rng = createRng(req.seed ?? 1);
  switch (req.kind) {
    case "custom":
      return normalizeCustom(req.text ?? "");
    case "drill":
      return drill(req, rng, req.count ?? 24).join(" ");
    case "words":
      return wordsText(req, rng);
    case "weak":
      return weakText(req, rng);
    case "phrases": {
      const pool = req.pool ?? [];
      const count = req.count ?? 10;
      const out: string[] = [];
      let bag: string[] = [];
      while (pool.length && out.length < count) {
        if (!bag.length) bag = shuffle(rng, pool);
        out.push(bag.pop()!);
      }
      return out.join(" ");
    }
    case "numbers": {
      const len = req.wordLen ?? [1, 4];
      const count = req.count ?? 20;
      const parts: string[] = [];
      for (let i = 0; i < count; i++) {
        if (req.digits !== undefined && rng() > req.digits) parts.push(pick(rng, WORDS.filter((w) => w.length <= 4)));
        else parts.push(numberToken(rng, len, req.charset));
      }
      return parts.join(" ");
    }
    case "sentences": {
      const count = Math.max(1, req.count ?? 3);
      const picks = shuffle(rng, SENTENCES).slice(0, count);
      return picks.join(" ");
    }
    case "quote": {
      const sentences: string[] = [];
      let wordCount = 0;
      for (const sentence of shuffle(rng, SENTENCES)) {
        const clean = sentence.replace(/^["']|["']$/g, "");
        sentences.push(clean);
        wordCount += clean.trim().split(/\s+/).length;
        if (wordCount >= 25) break;
      }
      return `"${sentences.join(" ")}"`;
    }
    case "paragraph": {
      const target = req.count ?? 40;
      let text = "";
      for (const p of shuffle(rng, PARAGRAPHS)) {
        text += (text ? " " : "") + p;
        if (text.split(" ").length >= target) break;
      }
      return text;
    }
    case "code": {
      const pack = CODE_PACKS.find((p) => p.id === req.lang) ?? CODE_PACKS[0];
      return pick(rng, pack.snippets);
    }
  }
}
