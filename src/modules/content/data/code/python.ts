import type { CodePack } from "../../types";

const pack: CodePack = {
  id: "python",
  name: "Python",
  order: 2,
  snippets: [
    String.raw`def average(values):
    if not values:
        return 0
    return sum(values) / len(values)`,
    String.raw`class Stack:
    def __init__(self):
        self.items = []

    def push(self, item):
        self.items.append(item)

    def pop(self):
        return self.items.pop()`,
    String.raw`def fizzbuzz(n):
    for i in range(1, n + 1):
        if i % 15 == 0:
            print("FizzBuzz")
        elif i % 3 == 0:
            print("Fizz")
        else:
            print(i)`,
    String.raw`words = ["apple", "banana", "cherry"]
lengths = {w: len(w) for w in words}
for word, size in lengths.items():
    print(f"{word}: {size}")`,
    String.raw`import json

with open("data.json") as handle:
    data = json.load(handle)
print(data["name"])`,
    String.raw`def is_palindrome(text):
    cleaned = [c.lower() for c in text if c.isalnum()]
    return cleaned == cleaned[::-1]`,
  ],
};

export default pack;
