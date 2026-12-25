import { describe, expect, it } from "vitest";
import { TypingSession } from "./session";

/** Types a string at a fixed interval, returns the time of the last key. */
function typeAll(s: TypingSession, text: string, start = 0, step = 100): number {
  let t = start;
  for (const ch of text) {
    s.input(ch, t);
    t += step;
  }
  return t - step;
}

describe("TypingSession basics", () => {
  it("starts idle and becomes running on first key", () => {
    const s = new TypingSession("abc");
    expect(s.status).toBe("idle");
    s.input("a", 1000);
    expect(s.status).toBe("running");
    expect(s.position).toBe(1);
  });

  it("finishes when the whole target is typed", () => {
    const s = new TypingSession("hi");
    expect(s.input("h", 0)).toBe("correct");
    expect(s.input("i", 100)).toBe("finished");
    expect(s.status).toBe("finished");
    expect(s.input("x", 200)).toBe("ignored");
  });

  it("can finish a timed session with a partial target", () => {
    const s = new TypingSession("a long target");
    s.input("a", 1000);
    expect(s.finish(11000)).toBe(true);
    expect(s.status).toBe("finished");
    expect(s.result()).toMatchObject({ durationMs: 10000, chars: 1 });
    expect(s.finish(12000)).toBe(false);
  });

  it("can extend an active target before reaching its end", () => {
    const s = new TypingSession("ab");
    s.input("a", 0);
    s.appendTarget("c");
    expect(s.input("b", 100)).toBe("correct");
    expect(s.input("c", 200)).toBe("finished");
    expect(s.result().chars).toBe(3);
  });

  it("cannot finish before the first key", () => {
    expect(new TypingSession("target").finish(1000)).toBe(false);
  });

  it("calculates WPM with 5 chars per word", () => {
    const text = "hello world"; // 11 chars
    const s = new TypingSession(text);
    s.input("h", 0);
    for (let i = 1; i < text.length; i++) s.input(text[i], i === text.length - 1 ? 6000 : i * 100);
    const m = s.metrics(6000);
    expect(m.elapsedMs).toBe(6000);
    expect(m.wpm).toBe(22); // 11/5 words in 0.1 minute
    expect(m.accuracy).toBe(100);
  });

  it("tracks accuracy and errors", () => {
    const s = new TypingSession("abcd");
    s.input("a", 0);
    s.input("x", 100); // wrong
    s.input("c", 200); // wrong (expected c at pos 2? no: pos 2 is 'c')
    const m = s.metrics(300);
    expect(m.errors).toBe(1);
    expect(m.keystrokes).toBe(3);
    expect(m.accuracy).toBeCloseTo(66.7, 1);
    expect(m.uncorrected).toBe(1);
  });

  it("per-position status reflects typed characters", () => {
    const s = new TypingSession("abc");
    s.input("a", 0);
    s.input("z", 10);
    expect(s.statusAt(0)).toBe("correct");
    expect(s.statusAt(1)).toBe("incorrect");
    expect(s.statusAt(2)).toBe("pending");
  });

  it("ignores multi-character input and treats CR as newline", () => {
    const s = new TypingSession("a\nb");
    expect(s.input("Enter", 0)).toBe("ignored");
    s.input("a", 0);
    expect(s.input("\r", 10)).toBe("correct");
  });
});

describe("backspace", () => {
  it("removes the last char and fixes uncorrected count", () => {
    const s = new TypingSession("abc");
    s.input("a", 0);
    s.input("x", 10);
    expect(s.hasUncorrectedError).toBe(true);
    expect(s.backspace(20)).toBe(true);
    expect(s.hasUncorrectedError).toBe(false);
    expect(s.position).toBe(1);
    expect(s.metrics(30).errors).toBe(1); // the mistake still counts against accuracy
  });

  it("does nothing at position 0", () => {
    expect(new TypingSession("a").backspace(0)).toBe(false);
  });

  it("final WPM counts only correct characters", () => {
    const s = new TypingSession("ab");
    s.input("x", 0);
    s.input("b", 6000); // wrong then right; finishes in continue mode with 1 wrong
    expect(s.status).toBe("finished");
    expect(s.metrics(6000).correctChars).toBe(1);
  });
});

describe("error behaviours", () => {
  it("block: wrong key does not advance but is counted", () => {
    const s = new TypingSession("ab", { errorBehavior: "block" });
    expect(s.input("x", 0)).toBe("incorrect");
    expect(s.position).toBe(0);
    expect(s.metrics(1).errors).toBe(1);
    s.input("a", 10);
    expect(s.input("b", 20)).toBe("finished");
  });

  it("correct: locked until the error is backspaced", () => {
    const s = new TypingSession("abc", { errorBehavior: "correct" });
    s.input("a", 0);
    expect(s.input("x", 10)).toBe("incorrect");
    expect(s.input("c", 20)).toBe("blocked");
    expect(s.position).toBe(2);
    s.backspace(30);
    expect(s.input("b", 40)).toBe("correct");
    expect(s.input("c", 50)).toBe("finished");
  });

  it("correct: a wrong last char does not finish the session", () => {
    const s = new TypingSession("ab", { errorBehavior: "correct" });
    s.input("a", 0);
    expect(s.input("z", 10)).toBe("incorrect");
    expect(s.status).toBe("running");
    s.backspace(20);
    expect(s.input("b", 30)).toBe("finished");
  });

  it("continue: finishes even with a wrong last char", () => {
    const s = new TypingSession("ab");
    s.input("a", 0);
    expect(s.input("z", 10)).toBe("finished");
    expect(s.metrics(10).uncorrected).toBe(1);
  });
});

describe("code: indentation", () => {
  const code = "if (x) {\n    y();\n}";

  it("auto-fills indentation after a newline and excludes it from WPM", () => {
    const s = new TypingSession(code, { autoIndent: true });
    typeAll(s, "if (x) {\n");
    expect(s.position).toBe("if (x) {\n    ".length);
    expect(s.nextChar).toBe("y");
    const m = s.metrics(1000);
    expect(m.typedChars).toBe("if (x) {\n".length);
  });

  it("backspace removes auto indentation in one step", () => {
    const s = new TypingSession(code, { autoIndent: true });
    typeAll(s, "if (x) {\n");
    s.backspace(2000);
    expect(s.position).toBe("if (x) {\n".length);
  });

  it("Tab fills a whitespace run when autoIndent is off", () => {
    const s = new TypingSession(code);
    typeAll(s, "if (x) {\n");
    expect(s.nextChar).toBe(" ");
    expect(s.indent(1500)).toBe(true);
    expect(s.nextChar).toBe("y");
  });

  it("Tab does nothing when the next char is not whitespace", () => {
    const s = new TypingSession("abc");
    expect(s.indent(0)).toBe(false);
  });

  it("requires typing literal spaces when no helpers are used", () => {
    const s = new TypingSession("a\n  b");
    typeAll(s, "a\n");
    expect(s.input(" ", 500)).toBe("correct");
    expect(s.input(" ", 600)).toBe("correct");
    expect(s.input("b", 700)).toBe("finished");
  });
});

describe("key stats and result", () => {
  it("records hits, misses and latency per expected key", () => {
    const s = new TypingSession("aab");
    s.input("a", 0);
    s.input("x", 200); // miss on 'a'
    s.backspace(250);
    s.input("a", 400);
    s.input("b", 600);
    const r = s.result();
    expect(r.keyStats["a"].hits).toBe(2);
    expect(r.keyStats["a"].misses).toBe(1);
    expect(r.keyStats["b"].hits).toBe(1);
    expect(r.keyStats["b"].timed).toBe(1);
    expect(r.keyStats["b"].ms).toBe(200);
  });

  it("builds a per-second series", () => {
    const s = new TypingSession("abcdefghij");
    typeAll(s, "abcdefghij", 0, 300);
    const r = s.result();
    expect(r.series.length).toBe(Math.ceil(r.durationMs / 1000));
    expect(r.series.every((n) => n > 0)).toBe(true);
    expect(r.chars).toBe(10);
  });

  it("reset restores a clean session", () => {
    const s = new TypingSession("ab");
    typeAll(s, "ab");
    s.reset();
    expect(s.status).toBe("idle");
    expect(s.position).toBe(0);
    expect(s.metrics(0).keystrokes).toBe(0);
  });
});
