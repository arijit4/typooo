// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import App from "@/App";

beforeAll(() => {
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {} })) as never;
  (globalThis as { ResizeObserver?: unknown }).ResizeObserver ??= class {
    observe() {}
    disconnect() {}
    unobserve() {}
  };
  window.scrollTo = (() => {}) as never;
});

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const chars = () => Array.from(document.querySelectorAll(".tt-c")).map((e) => e.textContent ?? "").join("");

async function typeAll(text: string) {
  for (const ch of text) {
    const key = ch === "\n" ? "Enter" : ch;
    await act(async () => {
      fireEvent.keyDown(window, { key });
    });
  }
}

describe("app smoke", () => {
  it("renders practice, accepts typing and shows a summary", async () => {
    window.location.hash = "#/practice";
    render(<App />);
    await waitFor(() => expect(document.querySelector(".tt")).not.toBeNull());
    const starLink = screen.getByRole("link", { name: "Star typooo on GitHub" });
    expect(starLink.getAttribute("href")).toBe("https://github.com/arijit4/typooo");
    expect(starLink.getAttribute("target")).toBe("_blank");
    fireEvent.click(screen.getByRole("button", { name: "Words" }));
    await waitFor(() => expect(chars().split(" ")).toHaveLength(25));
    const text = chars();
    expect(text.split(" ")).toHaveLength(25);
    await typeAll(text);
    await waitFor(() => expect(screen.getByText("Session summary")).toBeTruthy());
    expect(document.body.textContent).toContain("Accuracy");
    // history persisted
    await waitFor(() => expect(localStorage.getItem("typewise:v1:history")).toContain("wpm"));
  });

  it("passing a lesson unlocks the next one", async () => {
    window.location.hash = "#/levels/home-1";
    render(<App />);
    await waitFor(() => expect(document.querySelector(".tt")).not.toBeNull());
    await typeAll(chars()); // instant typing: very high WPM, 100% accuracy
    await waitFor(() => expect(screen.getByText("Target met")).toBeTruthy());
    expect(document.body.textContent).toContain("Unlocked");
    window.location.hash = "#/levels";
    await waitFor(() => expect(screen.getByRole("heading", { name: "Levels" })).toBeTruthy());
    expect(screen.getByRole("button", { name: /Reach for G and H$/ })).toBeTruthy(); // unlocked
    expect(screen.getByRole("button", { name: /Home row words, locked/ })).toBeTruthy(); // still locked
  });

  it("renders every page without crashing", async () => {
    for (const route of ["levels", "plan", "plan/1/a", "progress", "settings", "about", "levels/code-3"]) {
      window.location.hash = `#/${route}`;
      const { unmount } = render(<App />);
      await waitFor(() => expect(document.querySelector("main")).not.toBeNull());
      expect(document.querySelector("main")!.textContent!.length).toBeGreaterThan(20);
      unmount();
    }
  });

  it("uses a navigation drawer and fits the practice controls into its layout", async () => {
    window.location.hash = "#/practice";
    render(<App />);
    await waitFor(() => expect(document.querySelector(".tt")).not.toBeNull());
    expect(document.documentElement.style.getPropertyValue("--typing-size")).toBe("16px");
    expect(document.querySelector(".practice-page")).not.toBeNull();
    for (const mode of ["Time", "Words", "Quote", "Zen", "Custom"]) {
      expect(screen.getByRole("button", { name: mode })).toBeTruthy();
    }
    expect(screen.getByRole("group", { name: "Text modifiers" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Quote" }));
    await waitFor(() => expect(screen.queryByRole("group", { name: "Text modifiers" })).toBeNull());
    expect(screen.queryByRole("group", { name: "Time limit" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Words" }));
    await waitFor(() => expect(screen.getByRole("group", { name: "Text modifiers" })).toBeTruthy());
    fireEvent.click(screen.getByRole("button", { name: "Time" }));
    await waitFor(() => expect(screen.getByRole("group", { name: "Time limit" })).toBeTruthy());
    expect(screen.getByRole("button", { name: "50" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("group", { name: "Time limit" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Open navigation" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    expect(screen.queryByRole("link", { name: "Levels" })).toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "About" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "About typooo" })).toBeTruthy());
    expect(screen.getByText(/typooo does not send them anywhere/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Open navigation" }));
    fireEvent.click(screen.getByRole("link", { name: "Practice" }));
    await waitFor(() => expect(document.querySelector(".kb")).not.toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Hands" }));
    expect(document.querySelector(".kb")?.parentElement?.className).toContain("w-full");
    expect(document.querySelector(".kb")?.parentElement?.className).not.toContain("max-w-[760px]");
  });

  it("finishes a timed test when a custom time limit expires", async () => {
    window.location.hash = "#/practice";
    render(<App />);
    await waitFor(() => expect(document.querySelector(".tt")).not.toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Custom time limit" }));
    const duration = screen.getByRole("textbox", { name: "Test duration" });
    fireEvent.change(duration, { target: { value: "1h30m" } });
    expect(screen.getByText("1 hour 30 minutes")).toBeTruthy();
    fireEvent.change(duration, { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "apply" }));
    await typeAll(chars().slice(0, 1));
    await waitFor(() => expect(screen.getByText("Session summary")).toBeTruthy(), { timeout: 3000 });
    expect(document.body.textContent).toContain("Time");
  });

  it("supports infinite tests and bails out with the shortcut", async () => {
    window.location.hash = "#/practice";
    render(<App />);
    await waitFor(() => expect(document.querySelector(".tt")).not.toBeNull());
    fireEvent.click(screen.getByRole("button", { name: "Custom time limit" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Test duration" }), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "apply" }));
    expect(screen.getByLabelText("Infinite test")).toBeTruthy();
    await typeAll(chars().slice(0, 1));
    fireEvent.keyDown(window, { key: "p", ctrlKey: true, shiftKey: true });
    await waitFor(() => expect(screen.getByText("Session summary")).toBeTruthy());
  });

  it("settings categories switch and theme applies to the document", async () => {
    window.location.hash = "#/settings";
    render(<App />);
    await waitFor(() => screen.getByRole("tablist"));
    fireEvent.click(screen.getByRole("button", { name: "Dark" }));
    await waitFor(() => expect(document.documentElement.style.getPropertyValue("--surface-2")).toBe("#23272f"));
    fireEvent.click(screen.getByRole("button", { name: /Ocean/ }));
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("ocean"));
    for (const name of ["Practice", "Guidance", "Sound", "Progress and Data"]) {
      fireEvent.click(screen.getByRole("tab", { name: new RegExp(name) }));
    }
    expect(screen.getByText("Export data")).toBeTruthy();
  });
});
