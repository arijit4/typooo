export interface ThemeTokens {
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  fg: string;
  muted: string;
  accent: string;
  accentFg: string;
  ok: string;
  error: string;
}

export interface ThemeDef {
  id: string;
  name: string;
  order: number;
  mode: "light" | "dark";
  tokens: ThemeTokens;
}

export interface FontDef {
  id: string;
  name: string;
  stack: string;
  mono: boolean;
}
