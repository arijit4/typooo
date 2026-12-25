import type { Settings } from "@/core/types";
import type { IconName } from "@/app/icons";
import { LAYOUTS } from "@/modules/fingerGuide/fingers";
import { FONTS, SYSTEM_THEME_ID } from "@/modules/themes/registry";
import { SOUND_PACKS } from "@/modules/sound/registry";

export const DEFAULT_SETTINGS: Settings = {
  theme: SYSTEM_THEME_ID,
  font: "jetbrains",
  fontSize: 16,
  caretStyle: "line",
  smoothCaret: true,
  contentType: "time",
  codeLanguage: "javascript",
  wordCount: 25,
  timeLimitSeconds: 50,
  errorBehavior: "continue",
  autoIndent: true,
  punctuation: false,
  numbers: false,
  liveStats: true,
  customText: "",
  showHands: true,
  showKeyboard: true,
  keyboardLayout: "qwerty",
  soundEnabled: true,
  soundPack: "linear",
  volume: 50,
  dailyGoalMinutes: 5,
};

export function sanitizeSettings(raw: Partial<Settings> | null | undefined): Settings {
  const s = { ...DEFAULT_SETTINGS, ...(raw ?? {}) };
  if (!["time", "words", "quote", "zen", "custom"].includes(s.contentType)) s.contentType = "time";
  s.fontSize = Math.min(48, Math.max(16, Number(s.fontSize) || DEFAULT_SETTINGS.fontSize));
  s.volume = Math.min(100, Math.max(0, Number(s.volume) ?? 50));
  s.dailyGoalMinutes = Math.min(120, Math.max(1, Number(s.dailyGoalMinutes) || 5));
  s.wordCount = Math.min(200, Math.max(5, Number(s.wordCount) || 25));
  const timeLimit = Number(s.timeLimitSeconds);
  s.timeLimitSeconds = Number.isFinite(timeLimit)
    ? Math.min(86_400, Math.max(0, Math.round(timeLimit)))
    : DEFAULT_SETTINGS.timeLimitSeconds;
  return s;
}

interface Base {
  key: keyof Settings;
  label: string;
  description?: string;
}
export type FieldDef =
  | (Base & { type: "segmented" | "select"; options: { value: string | number; label: string }[] })
  | (Base & { type: "slider"; min: number; max: number; step: number; unit?: string })
  | (Base & { type: "toggle" })
  | (Base & { type: "theme" });

export interface CategoryDef {
  id: "appearance" | "practice" | "guidance" | "sound" | "data";
  label: string;
  icon: IconName;
  summary: string;
  fields: FieldDef[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: "appearance",
    label: "Appearance",
    icon: "palette",
    summary: "Theme, typography and caret",
    fields: [
      { key: "theme", label: "Theme", type: "theme", description: "Light, dark and accent themes. System follows your device." },
      { key: "font", label: "Typing font", type: "select", options: FONTS.map((f) => ({ value: f.id, label: f.name })) },
      { key: "fontSize", label: "Font size", type: "slider", min: 16, max: 44, step: 1, unit: "px" },
      {
        key: "caretStyle",
        label: "Caret style",
        type: "segmented",
        options: [
          { value: "line", label: "Line" },
          { value: "block", label: "Block" },
          { value: "underline", label: "Underline" },
          { value: "outline", label: "Outline" },
        ],
      },
      { key: "smoothCaret", label: "Smooth caret", type: "toggle", description: "Animate the caret between characters." },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    icon: "type",
    summary: "Content, length and error handling",
    fields: [
      {
        key: "contentType",
        label: "Content type",
        type: "select",
        options: [
          { value: "time", label: "Time" },
          { value: "words", label: "Words" },
          { value: "quote", label: "Quote" },
          { value: "zen", label: "Zen" },
          { value: "custom", label: "Custom text" },
        ],
      },
      {
        key: "wordCount",
        label: "Word count",
        type: "segmented",
        options: [10, 25, 50, 100].map((n) => ({ value: n, label: String(n) })),
        description: "Number of words in Words mode.",
      },
      {
        key: "errorBehavior",
        label: "Error behavior",
        type: "select",
        options: [
          { value: "continue", label: "Continue (errors stay, can backspace)" },
          { value: "block", label: "Block (wrong keys are ignored)" },
          { value: "correct", label: "Must fix (locked until backspace)" },
        ],
      },
      { key: "autoIndent", label: "Auto-indent code", type: "toggle", description: "Skip leading indentation after Enter. Tab also fills indentation." },
      { key: "punctuation", label: "Punctuation in words", type: "toggle" },
      { key: "numbers", label: "Numbers in words", type: "toggle" },
      { key: "liveStats", label: "Live stats", type: "toggle", description: "Show WPM and accuracy while typing." },
    ],
  },
  {
    id: "guidance",
    label: "Guidance",
    icon: "hand",
    summary: "Finger guide and keyboard",
    fields: [
      { key: "showHands", label: "Finger animation", type: "toggle", description: "Animated hands show which finger presses the next key." },
      { key: "showKeyboard", label: "On-screen keyboard", type: "toggle", description: "Highlights the next key and Shift when needed." },
      {
        key: "keyboardLayout",
        label: "Keyboard layout",
        type: "select",
        options: LAYOUTS.map((l) => ({ value: l.id, label: l.name })),
        description: "Changes the on-screen keyboard and finger map.",
      },
    ],
  },
  {
    id: "sound",
    label: "Sound",
    icon: "volume",
    summary: "Mechanical switch sounds",
    fields: [
      { key: "soundEnabled", label: "Key sounds", type: "toggle" },
      {
        key: "soundPack",
        label: "Switch type",
        type: "select",
        options: SOUND_PACKS.map((p) => ({ value: p.id, label: `${p.name} - ${p.description}` })),
      },
      { key: "volume", label: "Volume", type: "slider", min: 0, max: 100, step: 1, unit: "%" },
    ],
  },
  {
    id: "data",
    label: "Progress and Data",
    icon: "database",
    summary: "Daily goal and backups",
    fields: [{ key: "dailyGoalMinutes", label: "Daily goal", type: "slider", min: 1, max: 60, step: 1, unit: "min", description: "Minutes of typing needed to keep your streak." }],
  },
];
