import type { PlanDef } from "../types";

const HOME = "asdfghjkl";
const ALL = "abcdefghijklmnopqrstuvwxyz";

const plan: PlanDef = {
  id: "ten-day",
  title: "10-Day Typing Plan",
  days: [
    {
      day: 1,
      title: "Find the home row",
      focus: "Hand position and the eight anchor keys",
      goal: { wpm: 8, accuracy: 90 },
      tasks: [
        { id: "a", type: "lesson", lessonId: "home-1" },
        { id: "b", type: "lesson", lessonId: "home-2" },
        { id: "c", type: "practice", title: "Warm-down drill", text: { kind: "drill", charset: HOME, wordLen: [3, 5], count: 20 } },
      ],
    },
    {
      day: 2,
      title: "Home row words",
      focus: "Real words and weak-key revision",
      goal: { wpm: 12, accuracy: 92 },
      tasks: [
        { id: "a", type: "lesson", lessonId: "home-3" },
        { id: "b", type: "revision", title: "Revise weak keys", count: 20, fallbackKeys: "gh;" },
        { id: "c", type: "practice", title: "Short words", text: { kind: "words", charset: HOME, wordLen: [2, 4], count: 20 } },
      ],
    },
    {
      day: 3,
      title: "Reach the top row",
      focus: "Q W E R T Y U I O P",
      goal: { wpm: 14, accuracy: 92 },
      tasks: [
        { id: "a", type: "lesson", lessonId: "top-1" },
        { id: "b", type: "lesson", lessonId: "top-2" },
        { id: "c", type: "revision", title: "Revise weak keys", count: 20, fallbackKeys: "qwertyuiop" },
      ],
    },
    {
      day: 4,
      title: "Top row fluency",
      focus: "Longer words, then a first look at the bottom row",
      goal: { wpm: 16, accuracy: 93 },
      tasks: [
        { id: "a", type: "lesson", lessonId: "top-3" },
        { id: "b", type: "lesson", lessonId: "bottom-1" },
        { id: "c", type: "revision", title: "Revise weak keys", count: 20, fallbackKeys: "zxcvbnm" },
      ],
    },
    {
      day: 5,
      title: "Bottom row",
      focus: "Z X C V B N M and punctuation basics",
      goal: { wpm: 18, accuracy: 93 },
      tasks: [
        { id: "a", type: "lesson", lessonId: "bottom-2" },
        { id: "b", type: "lesson", lessonId: "bottom-3" },
        { id: "c", type: "practice", title: "Bottom row words", text: { kind: "words", charset: ALL, focus: "zxcvbnm", focusMin: 2, wordLen: [3, 6], count: 20 } },
      ],
    },
    {
      day: 6,
      title: "Capital letters",
      focus: "Opposite-hand Shift technique",
      goal: { wpm: 20, accuracy: 94 },
      tasks: [
        { id: "a", type: "lesson", lessonId: "caps-1" },
        { id: "b", type: "lesson", lessonId: "caps-2" },
        { id: "c", type: "revision", title: "Revise weak keys", count: 25, fallbackKeys: "etaoin" },
      ],
    },
    {
      day: 7,
      title: "Numbers",
      focus: "The number row and mixed text",
      goal: { wpm: 20, accuracy: 93 },
      tasks: [
        { id: "a", type: "lesson", lessonId: "num-1" },
        { id: "b", type: "lesson", lessonId: "num-2" },
        { id: "c", type: "lesson", lessonId: "num-3" },
      ],
    },
    {
      day: 8,
      title: "Punctuation",
      focus: "Marks and symbols in natural writing",
      goal: { wpm: 22, accuracy: 94 },
      tasks: [
        { id: "a", type: "lesson", lessonId: "punct-1" },
        { id: "b", type: "lesson", lessonId: "punct-2" },
        { id: "c", type: "revision", title: "Revise weak keys", count: 25, fallbackKeys: ";:'\"()" },
      ],
    },
    {
      day: 9,
      title: "Code basics",
      focus: "Indentation, brackets and operators",
      goal: { wpm: 22, accuracy: 94 },
      tasks: [
        { id: "a", type: "lesson", lessonId: "code-1" },
        { id: "b", type: "lesson", lessonId: "code-2" },
        { id: "c", type: "practice", title: "Paragraph", text: { kind: "paragraph", count: 40 } },
      ],
    },
    {
      day: 10,
      title: "Final test",
      focus: "Show everything you have learned",
      goal: { wpm: 25, accuracy: 95 },
      tasks: [
        { id: "a", type: "practice", title: "Warm-up", text: { kind: "words", wordLen: [3, 7], count: 20 } },
        { id: "b", type: "revision", title: "Last weak-key check", count: 20, fallbackKeys: "etaoin" },
        {
          id: "t",
          type: "test",
          title: "Final test: paragraph",
          text: { kind: "paragraph", count: 60 },
          targets: { wpm: 25, accuracy: 95 },
        },
      ],
    },
  ],
};

export default plan;
