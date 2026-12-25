import type { LevelDef } from "../types";

const level: LevelDef = {
  id: "punctuation",
  order: 6,
  title: "Punctuation",
  summary: "Commas, quotes, brackets and symbols that real writing needs.",
  lessons: [
    {
      id: "punct-1",
      title: "Everyday marks",
      description: "Commas, periods, question marks, quotes and brackets.",
      keys: ",.;:!?\"'()",
      text: { kind: "words", wordLen: [3, 6], count: 30, punctuation: 0.35 },
      targets: { wpm: 20, accuracy: 93 },
    },
    {
      id: "punct-2",
      title: "Real sentences",
      description: "Apostrophes, quotes, colons and prices inside natural text.",
      keys: "'\":$()",
      text: { kind: "sentences", count: 5 },
      targets: { wpm: 24, accuracy: 94 },
    },
    {
      id: "punct-3",
      title: "Symbols",
      description: "Heavy punctuation and symbols such as # @ & % $ _ and -.",
      keys: "#@&%$_-",
      text: { kind: "words", wordLen: [3, 7], count: 35, punctuation: 0.7, digits: 0.15 },
      targets: { wpm: 26, accuracy: 94 },
    },
  ],
};

export default level;
