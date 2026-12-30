import type { Targets, TextRequest } from "@/core/types";
import type { PlanDay, PlanDef, PlanTask } from "../types";
import {
  ACRONYMS,
  CAP_SENTENCES,
  NAMES,
  NUMBER_SENTENCES,
  PUNCT_SENTENCES,
  PUNCT_WORDS,
  SYMBOL_EVERYDAY,
  SYMBOL_LINES,
  SYMBOL_PAIRS,
  TITLES,
} from "./phrases";

type Text = Omit<TextRequest, "seed">;

const UPPER = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/** Keys each day introduces. Text for day N only ever uses keys from days 1..N. */
const NEW_KEYS = [
  "fjdk",
  "sla;",
  "gh",
  "ei",
  "ru",
  "ty",
  "wo",
  "nv",
  "mc,",
  "qp",
  "b.",
  "xz/",
  UPPER,
  "",
  "12345",
  "67890",
  "'\"?!:-",
  "()[]{}<>=+_*&%$#@|\\^~`",
  "",
  "",
];

const learned = (day: number) => NEW_KEYS.slice(0, day).join("");

const practice = (id: string, title: string, text: Text, targets?: Targets): PlanTask => ({ id, type: "practice", title, text, targets });
const timed = (id: string, title: string, seconds: number, text: Text, targets?: Targets): PlanTask => ({
  id,
  type: "practice",
  title,
  text,
  targets,
  timeLimitSeconds: seconds,
});
const check = (text: Text, targets: Targets, title = "Checkpoint"): PlanTask => ({ id: "check", type: "test", title, text, targets });
const warmup: PlanTask = { id: "warmup", type: "warmup", title: "2-minute weak-key review" };

const ease = (goal: Targets, factor: number): Targets => ({ wpm: Math.round(goal.wpm * factor), accuracy: 90 });
const step = (goal: Targets): Targets => ({ wpm: goal.wpm + 1, accuracy: goal.accuracy });
const show = (keys: string) => [...keys.toUpperCase()].join(" ");

function letterDay(day: number, title: string, focus: string, goal: Targets): PlanDay {
  const charset = learned(day);
  const fresh = NEW_KEYS[day - 1];
  const letters = fresh.replace(/[^a-z]/g, "");
  const marks = [...charset].filter((c) => ",.".includes(c)).join("");
  const punct = marks ? { punctuation: 0.2, punctuationChars: marks } : {};
  // a couple of anchor keys keep the very first drill from being one key repeated
  const meetSet = [...new Set("fj" + fresh)].join("");

  return {
    day,
    title,
    focus,
    phase: "Letters",
    goal,
    newKeys: fresh,
    tasks: [
      warmup,
      practice("meet", `Meet ${show(fresh)}`, { kind: "drill", charset: meetSet, focus: fresh, wordLen: [2, 3], count: 32 }, ease(goal, 0.7)),
      practice("mix", "Mix with what you know", { kind: "drill", charset, focus: fresh, wordLen: [3, 5], count: 36 }, ease(goal, 0.8)),
      practice("words", "New-key words", { kind: "words", charset, focus: letters, wordLen: [2, 5], count: 40 }),
      practice("flow", "Longer words", { kind: "words", charset, wordLen: [3, 7], count: 45, ...punct }),
      check({ kind: "words", charset, focus: letters, wordLen: [2, 7], count: 45, ...punct }, step(goal)),
    ],
  };
}

const day1: PlanDay = {
  day: 1,
  title: "Find the home bumps",
  focus: "Index fingers on F and J, middle fingers on D and K",
  phase: "Letters",
  goal: { wpm: 8, accuracy: 90 },
  newKeys: NEW_KEYS[0],
  tasks: [
    practice("meet", "Meet F J", { kind: "drill", charset: "fj", wordLen: [2, 3], count: 30 }, { wpm: 5, accuracy: 90 }),
    practice("meet2", "Add D K", { kind: "drill", charset: "fjdk", focus: "dk", wordLen: [2, 3], count: 32 }, { wpm: 6, accuracy: 90 }),
    practice("mix", "Four-key patterns", { kind: "drill", charset: "fjdk", wordLen: [3, 4], count: 36 }),
    practice("flow", "Build the rhythm", { kind: "drill", charset: "fjdk", wordLen: [4, 5], count: 36 }),
    check({ kind: "drill", charset: "fjdk", wordLen: [2, 5], count: 40 }, { wpm: 9, accuracy: 90 }),
  ],
};

const ALL13 = learned(13);
const LEFT = "qwertasdfgzxcvb";
const RIGHT = "yuiophjklnm";
const capsGoal = { wpm: 18, accuracy: 93 };

const capitalDays: PlanDay[] = [
  {
    day: 13,
    title: "Capital letters",
    focus: "Hold Shift with the pinky of the opposite hand",
    phase: "Capitals",
    goal: capsGoal,
    newKeys: NEW_KEYS[12],
    tasks: [
      warmup,
      practice("rshift", "Right Shift: left-hand capitals", { kind: "words", charset: ALL13, initials: LEFT, capitals: 1, wordLen: [2, 5], count: 35 }, ease(capsGoal, 0.8)),
      practice("lshift", "Left Shift: right-hand capitals", { kind: "words", charset: ALL13, initials: RIGHT, capitals: 1, wordLen: [2, 5], count: 35 }, ease(capsGoal, 0.8)),
      practice("both", "Switch Shift every word", { kind: "words", charset: ALL13, capitals: 1, wordLen: [3, 6], count: 40 }),
      practice("names", "Names and places", { kind: "phrases", pool: NAMES, count: 35 }),
      practice("sentences", "Sentences full of names", { kind: "phrases", pool: CAP_SENTENCES, count: 7 }),
      check({ kind: "phrases", pool: CAP_SENTENCES, count: 8 }, step(capsGoal)),
    ],
  },
  {
    day: 14,
    title: "Capitals in motion",
    focus: "Acronyms, titles and fast Shift release",
    phase: "Capitals",
    goal: { wpm: 20, accuracy: 93 },
    newKeys: "",
    tasks: [
      warmup,
      practice("acronyms", "ALL CAPS bursts", { kind: "phrases", pool: ACRONYMS, count: 30 }, { wpm: 14, accuracy: 92 }),
      practice("titles", "Title Case", { kind: "phrases", pool: TITLES, count: 12 }),
      practice("names", "Names and places", { kind: "phrases", pool: NAMES, count: 45 }),
      practice("sentences", "Capital-rich sentences", { kind: "phrases", pool: CAP_SENTENCES, count: 10 }),
      check({ kind: "phrases", pool: [...CAP_SENTENCES, ...TITLES], count: 12 }, { wpm: 21, accuracy: 94 }),
    ],
  },
];

const numberDays: PlanDay[] = [
  {
    day: 15,
    title: "Numbers 1 to 5",
    focus: "Left hand reaches up and comes straight home",
    phase: "Numbers and symbols",
    goal: { wpm: 16, accuracy: 92 },
    newKeys: NEW_KEYS[14],
    tasks: [
      warmup,
      practice("meet", "Meet 1 2 3 4 5", { kind: "drill", charset: "12345", wordLen: [1, 3], count: 32 }, { wpm: 11, accuracy: 90 }),
      practice("long", "Longer numbers", { kind: "numbers", charset: learned(15), wordLen: [2, 5], count: 30 }, { wpm: 13, accuracy: 91 }),
      practice("mix", "Words and numbers", { kind: "words", charset: learned(15), digits: 0.4, capitals: 0.15, wordLen: [2, 6], count: 40 }),
      practice("home", "Back and forth", { kind: "drill", charset: "asdfg12345", focus: "12345", wordLen: [2, 4], count: 36 }),
      check({ kind: "words", charset: learned(15), digits: 0.4, wordLen: [3, 6], count: 40 }, { wpm: 17, accuracy: 93 }),
    ],
  },
  {
    day: 16,
    title: "Numbers 6 to 0",
    focus: "Right hand takes the other half of the row",
    phase: "Numbers and symbols",
    goal: { wpm: 17, accuracy: 93 },
    newKeys: NEW_KEYS[15],
    tasks: [
      warmup,
      practice("meet", "Meet 6 7 8 9 0", { kind: "drill", charset: "67890", wordLen: [1, 3], count: 32 }, { wpm: 11, accuracy: 90 }),
      practice("long", "All ten digits", { kind: "numbers", charset: learned(16), wordLen: [2, 5], count: 32 }, { wpm: 14, accuracy: 92 }),
      practice("mix", "Words and numbers", { kind: "words", charset: learned(16), digits: 0.4, capitals: 0.15, wordLen: [2, 6], count: 40 }),
      practice("sentences", "Numbers in sentences", { kind: "phrases", pool: NUMBER_SENTENCES, count: 8 }),
      check({ kind: "phrases", pool: NUMBER_SENTENCES, count: 9 }, { wpm: 18, accuracy: 93 }),
    ],
  },
  {
    day: 17,
    title: "Punctuation",
    focus: "Apostrophes, quotes, questions, colons and dashes",
    phase: "Numbers and symbols",
    goal: { wpm: 20, accuracy: 93 },
    newKeys: NEW_KEYS[16],
    tasks: [
      warmup,
      practice("meet", "Marks on words", { kind: "phrases", pool: PUNCT_WORDS, count: 36 }, { wpm: 15, accuracy: 91 }),
      practice("ends", "Ends of sentences", { kind: "words", charset: learned(17), punctuation: 0.7, punctuationChars: "?!:.,;", capitals: 0.3, wordLen: [2, 6], count: 40 }),
      practice("sentences", "Real sentences", { kind: "phrases", pool: PUNCT_SENTENCES, count: 8 }),
      practice("mixed", "Punctuation and numbers", { kind: "phrases", pool: [...PUNCT_SENTENCES, ...NUMBER_SENTENCES], count: 9 }),
      check({ kind: "phrases", pool: PUNCT_SENTENCES, count: 10 }, { wpm: 21, accuracy: 94 }),
    ],
  },
  {
    day: 18,
    title: "Symbols and brackets",
    focus: "The keys programmers and power users live on",
    phase: "Numbers and symbols",
    goal: { wpm: 16, accuracy: 92 },
    newKeys: NEW_KEYS[17],
    tasks: [
      warmup,
      practice("pairs", "Bracket pairs", { kind: "phrases", pool: SYMBOL_PAIRS, count: 32 }, { wpm: 12, accuracy: 90 }),
      practice("everyday", "Emails, prices and tags", { kind: "phrases", pool: SYMBOL_EVERYDAY, count: 24 }),
      practice("lines", "Operators in context", { kind: "phrases", pool: SYMBOL_LINES, count: 10 }),
      practice("code", "JavaScript snippet", { kind: "code", lang: "javascript" }),
      check({ kind: "phrases", pool: [...SYMBOL_EVERYDAY, ...SYMBOL_LINES], count: 16 }, { wpm: 17, accuracy: 92 }),
    ],
  },
];

const everything = learned(NEW_KEYS.length);
const mixed: Text = { kind: "words", charset: everything, punctuation: 0.2, digits: 0.1, capitals: 0.2, wordLen: [2, 8], count: 80 };

const masteryDays: PlanDay[] = [
  {
    day: 19,
    title: "Stamina",
    focus: "Hold your accuracy while the text keeps coming",
    phase: "Mastery",
    goal: { wpm: 22, accuracy: 94 },
    newKeys: "",
    tasks: [
      warmup,
      practice("paragraph", "A full paragraph", { kind: "paragraph", count: 60 }),
      practice("py", "Python snippet", { kind: "code", lang: "python" }, { wpm: 18, accuracy: 92 }),
      practice("cpp", "C++ snippet", { kind: "code", lang: "cpp" }, { wpm: 18, accuracy: 92 }),
      timed("endurance", "3-minute endurance run", 180, mixed, { wpm: 22, accuracy: 93 }),
      check({ kind: "paragraph", count: 70 }, { wpm: 24, accuracy: 94 }),
    ],
  },
  {
    day: 20,
    title: "Final test",
    focus: "Show everything you have learned",
    phase: "Mastery",
    goal: { wpm: 25, accuracy: 95 },
    newKeys: "",
    tasks: [
      warmup,
      practice("words", "Loosen up", { kind: "words", wordLen: [3, 7], count: 40 }),
      practice("sentences", "Sentences", { kind: "sentences", count: 8 }),
      timed("sprint", "1-minute sprint", 60, mixed, { wpm: 26, accuracy: 93 }),
      check({ kind: "paragraph", count: 80 }, { wpm: 30, accuracy: 95 }, "Final test"),
    ],
  },
];

const plan: PlanDef = {
  id: "course",
  title: "Touch Typing Course",
  days: [
    day1,
    letterDay(2, "Complete the home row", "Ring and pinky fingers join in", { wpm: 9, accuracy: 90 }),
    letterDay(3, "Stretch to G and H", "Index fingers reach inward, then come home", { wpm: 10, accuracy: 91 }),
    letterDay(4, "E and I", "Middle fingers reach up, and real words open up", { wpm: 11, accuracy: 92 }),
    letterDay(5, "R and U", "Index fingers reach up", { wpm: 12, accuracy: 92 }),
    letterDay(6, "T and Y", "The long index stretch on the top row", { wpm: 13, accuracy: 92 }),
    letterDay(7, "W and O", "Ring fingers reach up", { wpm: 14, accuracy: 93 }),
    letterDay(8, "N and V", "Index fingers curl down to the bottom row", { wpm: 14, accuracy: 93 }),
    letterDay(9, "M, C and comma", "More of the bottom row", { wpm: 15, accuracy: 93 }),
    letterDay(10, "Q and P", "Pinkies reach up", { wpm: 16, accuracy: 93 }),
    letterDay(11, "B and period", "The longest stretch, and your first full stops", { wpm: 17, accuracy: 93 }),
    letterDay(12, "X, Z and slash", "The whole alphabet is now yours", { wpm: 18, accuracy: 93 }),
    ...capitalDays,
    ...numberDays,
    ...masteryDays,
  ],
};

export default plan;
