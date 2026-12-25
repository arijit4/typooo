import type { LevelDef } from "../types";

const level: LevelDef = {
  id: "code",
  order: 7,
  title: "Code",
  summary: "Braces, operators and indentation in JavaScript, Python and C++.",
  lessons: [
    {
      id: "code-1",
      title: "JavaScript",
      description: "Functions, arrow functions and array methods.",
      keys: "{}[]()=>;",
      text: { kind: "code", lang: "javascript" },
      targets: { wpm: 18, accuracy: 92 },
    },
    {
      id: "code-2",
      title: "Python",
      description: "Indentation-sensitive code, colons and comprehensions.",
      keys: ":[]()_",
      text: { kind: "code", lang: "python" },
      targets: { wpm: 20, accuracy: 93 },
    },
    {
      id: "code-3",
      title: "C++",
      description: "Templates, references, includes and scope operators.",
      keys: "<>&::#",
      text: { kind: "code", lang: "cpp" },
      targets: { wpm: 22, accuracy: 93 },
    },
  ],
};

export default level;
