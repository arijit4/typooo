import { fontStack, resolveTheme } from "./registry";

const kebab = (s: string) => s.replace(/[A-Z0-9]/g, (c) => "-" + c.toLowerCase());

export interface Appearance {
  theme: string;
  font: string;
  fontSize: number;
  caretStyle: string;
}

/** Writes theme tokens and typography as CSS custom properties on <html>. */
export function applyAppearance(a: Appearance): void {
  const root = document.documentElement;
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  const theme = resolveTheme(a.theme, prefersDark);
  for (const [k, v] of Object.entries(theme.tokens)) root.style.setProperty(`--${kebab(k)}`, v);
  root.style.setProperty("color-scheme", theme.mode);
  root.dataset.theme = theme.id;
  root.dataset.mode = theme.mode;
  root.style.setProperty("--font-typing", fontStack(a.font));
  root.style.setProperty("--typing-size", `${a.fontSize}px`);
  root.dataset.caret = a.caretStyle;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme.tokens.bg);
}
