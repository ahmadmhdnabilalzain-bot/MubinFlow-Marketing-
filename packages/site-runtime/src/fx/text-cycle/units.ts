// Cut a string into the units a text effect may change. Cursive
// scripts join their letters, so they are cut at the word, never at
// the letter: an effect may show a word or hide it, never half of it.
import { isCursive, splitGraphemes } from "../../split-text";

export type Grain = "glyph" | "word";
export interface Unit { text: string; fixed: boolean }
export interface Cut { units: Unit[]; grain: Grain }

const BLANK = /^\s+$/;

export function cut(text: string): Cut {
  const grain: Grain = isCursive(text) ? "word" : "glyph";
  const parts = grain === "word"
    ? text.split(/(\s+)/).filter((s) => s !== "")
    : splitGraphemes(text);
  return {
    grain,
    units: parts.map((p) => ({ text: p, fixed: BLANK.test(p) })),
  };
}

export const glyphCount = (s: string): number => splitGraphemes(s).length;

// A small seeded generator, so a run can be repeated exactly.
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A number from a caller, or the fallback when it is NaN or infinite:
// a bad option must never make a run that cannot end.
export const finiteOr = (n: number | undefined, fallback: number): number =>
  typeof n === "number" && Number.isFinite(n) ? n : fallback;
