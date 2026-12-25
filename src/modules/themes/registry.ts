import type { FontDef, ThemeDef } from "./types";

const modules = import.meta.glob<{ default: ThemeDef }>("./data/*.ts", { eager: true });

export const THEMES: ThemeDef[] = Object.values(modules)
  .map((m) => m.default)
  .sort((a, b) => a.order - b.order);

export const SYSTEM_THEME_ID = "system";

export function resolveTheme(id: string, prefersDark: boolean): ThemeDef {
  if (id === SYSTEM_THEME_ID) return THEMES.find((t) => t.id === (prefersDark ? "dark" : "light")) ?? THEMES[0];
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export const FONTS: FontDef[] = [
  { id: "jetbrains", name: "JetBrains Mono", mono: true, stack: '"JetBrains Mono Variable", ui-monospace, "SF Mono", Menlo, Consolas, monospace' },
  { id: "system-mono", name: "System mono", mono: true, stack: 'ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace' },
  { id: "courier", name: "Typewriter", mono: true, stack: '"Courier New", Courier, "Liberation Mono", monospace' },
  { id: "inter", name: "Inter (sans)", mono: false, stack: '"Inter Variable", system-ui, -apple-system, "Segoe UI", sans-serif' },
  { id: "serif", name: "Serif", mono: false, stack: 'Georgia, "Times New Roman", serif' },
];

export function fontStack(id: string): string {
  return (FONTS.find((f) => f.id === id) ?? FONTS[0]).stack;
}
