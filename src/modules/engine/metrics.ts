/** Pure metric helpers (standard definition: 1 word = 5 characters). */

export const CHARS_PER_WORD = 5;

export function calcWpm(chars: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || chars <= 0) return 0;
  return chars / CHARS_PER_WORD / (elapsedMs / 60_000);
}

export function calcAccuracy(correct: number, total: number): number {
  if (total <= 0) return 100;
  return (correct / total) * 100;
}

export const round1 = (n: number) => Math.round(n * 10) / 10;
