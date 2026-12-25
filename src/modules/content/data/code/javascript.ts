import type { CodePack } from "../../types";

const pack: CodePack = {
  id: "javascript",
  name: "JavaScript",
  order: 1,
  snippets: [
    String.raw`function sum(numbers) {
  let total = 0;
  for (const n of numbers) {
    total += n;
  }
  return total;
}`,
    String.raw`const users = [
  { name: "Ada", age: 36 },
  { name: "Linus", age: 28 },
];
const names = users
  .filter((u) => u.age > 30)
  .map((u) => u.name);
console.log(names);`,
    String.raw`async function getJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Request failed: " + response.status);
  }
  return response.json();
}`,
    String.raw`class Counter {
  constructor(start = 0) {
    this.value = start;
  }
  increment() {
    this.value += 1;
    return this;
  }
}`,
    String.raw`const debounce = (fn, wait) => {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
};`,
    String.raw`function fib(n) {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
}
const first = Array.from({ length: 10 }, (_, i) => fib(i));`,
    String.raw`const counts = {};
for (const word of text.split(" ")) {
  counts[word] = (counts[word] || 0) + 1;
}
const top = Object.entries(counts)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 3);`,
  ],
};

export default pack;
