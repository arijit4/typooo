import type { LevelDef } from "../types";

const level: LevelDef = {
  id: "numbers",
  order: 5,
  title: "Numbers",
  summary: "Find 1 to 0 on the number row and keep your hands anchored.",
  lessons: [
    {
      id: "num-1",
      title: "Short numbers",
      description: "One to three digit numbers.",
      keys: "1234567890",
      text: { kind: "numbers", wordLen: [1, 3], count: 24 },
      targets: { wpm: 14, accuracy: 92 },
    },
    {
      id: "num-2",
      title: "Long numbers",
      description: "Longer numbers, decimals, times and prices.",
      keys: "1234567890",
      text: { kind: "numbers", wordLen: [2, 5], count: 24 },
      targets: { wpm: 18, accuracy: 93 },
    },
    {
      id: "num-3",
      title: "Words and numbers",
      description: "Switch between letters and digits without losing rhythm.",
      keys: "1234567890",
      text: { kind: "words", wordLen: [3, 6], count: 30, digits: 0.35, capitals: 0.1 },
      targets: { wpm: 22, accuracy: 94 },
    },
  ],
};

export default level;
