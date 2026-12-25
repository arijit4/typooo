import type { LevelDef } from "../types";

const level: LevelDef = {
  id: "capitals",
  order: 4,
  title: "Capitals",
  summary: "Use the opposite-hand Shift key for clean, consistent capital letters.",
  lessons: [
    {
      id: "caps-1",
      title: "Capitalised words",
      description: "Hold Shift with the opposite pinky, then release before the next letter.",
      keys: "Shift",
      text: { kind: "words", wordLen: [3, 6], count: 25, capitals: 0.35 },
      targets: { wpm: 20, accuracy: 93 },
    },
    {
      id: "caps-2",
      title: "Short sentences",
      description: "Every sentence starts with a capital, and some names too.",
      keys: "Shift",
      text: { kind: "sentences", count: 4 },
      targets: { wpm: 23, accuracy: 94 },
    },
    {
      id: "caps-3",
      title: "Sentence flow",
      description: "A longer run of sentences with capitals and punctuation.",
      keys: "Shift",
      text: { kind: "sentences", count: 6 },
      targets: { wpm: 26, accuracy: 95 },
    },
  ],
};

export default level;
