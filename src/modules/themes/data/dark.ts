import type { ThemeDef } from "../types";

const theme: ThemeDef = {
  id: "dark",
  name: "Dark",
  order: 2,
  mode: "dark",
  tokens: {
    bg: "#121418",
    surface: "#1a1d23",
    surface2: "#23272f",
    border: "#2d323b",
    fg: "#e6e8ec",
    muted: "#8d94a0",
    accent: "#7c9cff",
    accentFg: "#0d1220",
    ok: "#4fc283",
    error: "#ff6b6b",
  },
};
export default theme;
