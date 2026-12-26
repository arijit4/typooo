import type { LevelDef } from "../types";

const LETTERS = "abcdefghijklmnopqrstuvwxyz";

const level: LevelDef = {
  id: "bottom-row",
  order: 3,
  title: "Bottom Row",
  summary: "Curl down to Z X C V B N M and the comma, period and slash.",
  lessons: [
    {
      id: "bottom-1",
      title: "Reach down",
      description: "Drills on the bottom row, anchored by the home row.",
      keys: "zxcvbnm",
      text: { kind: "drill", charset: "asdfjkl" + "zxcvbnm", focus: "zxcvbnm", wordLen: [2, 4], count: 24 },
      targets: { wpm: 14, accuracy: 92 },
    },
    {
      id: "bottom-2",
      title: "All letters",
      description: "Words that use every row, weighted toward the bottom row.",
      keys: "zxcvbnm",
      text: { kind: "words", charset: LETTERS, focus: "zxcvbnm", focusMin: 2, wordLen: [3, 6], count: 30 },
      targets: { wpm: 18, accuracy: 93 },
    },
    {
      id: "bottom-3",
      title: "Commas, periods and slash",
      description: "Longer words with light punctuation from the bottom row.",
      keys: ",./",
      text: { kind: "words", charset: LETTERS, focus: "zxcvbnm", focusMin: 2, wordLen: [4, 8], count: 35, punctuation: 0.15, punctuationChars: ",." },
      targets: { wpm: 22, accuracy: 94 },
    },
  ],
};

export default level;
