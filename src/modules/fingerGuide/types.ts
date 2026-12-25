export interface LayoutRow {
  base: string;
  shift: string;
}

/** Four letter rows (number, top, home, bottom), position-based. */
export interface KeyboardLayout {
  id: string;
  name: string;
  order: number;
  rows: [LayoutRow, LayoutRow, LayoutRow, LayoutRow];
}

export type FingerId = "lp" | "lr" | "lm" | "li" | "lt" | "rt" | "ri" | "rm" | "rr" | "rp";
export type FingerType = "pinky" | "ring" | "middle" | "index" | "thumb";

export interface KeyLocation {
  /** id of the physical key, e.g. r2c3, space, enter, tab */
  keyId: string;
  finger: FingerId;
  /** needs Shift */
  shift: boolean;
  /** finger that holds Shift (opposite hand) */
  shiftFinger?: FingerId;
  shiftKeyId?: "shiftL" | "shiftR";
}
