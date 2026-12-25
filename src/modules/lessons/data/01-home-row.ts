import type { LevelDef } from "../types";

const HOME_WORDS = [
  "as", "ad", "all", "ash", "ask", "add", "dad", "fad", "gas", "had", "has", "lad", "sad", "lass", "alas",
  "dash", "fall", "flag", "flask", "gash", "glad", "hall", "hash", "lash", "salad", "shall", "falls", "halls",
  "alfalfa", "shalls", "adds", "asks", "dads", "flash", "slash", "gashs", "lads", "fads", "hag", "had",
];

const level: LevelDef = {
  id: "home-row",
  order: 1,
  title: "Home Row",
  summary: "Rest your fingers on A S D F and J K L ; and learn to return to them.",
  lessons: [
    {
      id: "home-1",
      title: "Anchor keys",
      description: "Short drills on A S D F J K L ; to build the home position.",
      keys: "asdfjkl;",
      text: { kind: "drill", charset: "asdfjkl;", wordLen: [2, 4], count: 24 },
      targets: { wpm: 8, accuracy: 90 },
    },
    {
      id: "home-2",
      title: "Reach for G and H",
      description: "Index fingers stretch inward to G and H, then come home.",
      keys: "gh",
      text: { kind: "drill", charset: "asdfghjkl", focus: "gh", wordLen: [3, 5], count: 24 },
      targets: { wpm: 10, accuracy: 92 },
    },
    {
      id: "home-3",
      title: "Home row words",
      description: "Real words that live entirely on the home row.",
      keys: "asdfghjkl",
      text: { kind: "words", charset: "asdfghjkl", extraWords: HOME_WORDS, wordLen: [2, 7], count: 25 },
      targets: { wpm: 12, accuracy: 94 },
    },
  ],
};

export default level;
