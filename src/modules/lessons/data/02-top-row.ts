import type { LevelDef } from "../types";

const CHARS = "asdfghjklqwertyuiop";

const level: LevelDef = {
  id: "top-row",
  order: 2,
  title: "Top Row",
  summary: "Reach up to Q W E R T Y U I O P without leaving the home row behind.",
  lessons: [
    {
      id: "top-1",
      title: "Reach up",
      description: "Drills that mix the top row with the home row.",
      keys: "qwertyuiop",
      text: { kind: "drill", charset: CHARS, focus: "qwertyuiop", wordLen: [2, 4], count: 24 },
      targets: { wpm: 12, accuracy: 92 },
    },
    {
      id: "top-2",
      title: "Short words",
      description: "Three to five letter words using the top and home rows.",
      keys: "qwertyuiop",
      text: { kind: "words", charset: CHARS, focus: "qwertyuiop", focusMin: 2, wordLen: [3, 5], count: 25 },
      targets: { wpm: 15, accuracy: 93 },
    },
    {
      id: "top-3",
      title: "Longer words",
      description: "Longer words build rhythm between both rows.",
      keys: "qwertyuiop",
      text: { kind: "words", charset: CHARS, focus: "qwertyuiop", focusMin: 2, wordLen: [4, 8], count: 30 },
      targets: { wpm: 18, accuracy: 94 },
    },
  ],
};

export default level;
