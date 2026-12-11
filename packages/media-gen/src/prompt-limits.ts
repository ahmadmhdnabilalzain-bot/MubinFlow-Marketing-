// What each model family takes: length of prompt, clip length, ratios.
// Clip lengths and ratios are the host catalogue's (model-facts.md,
// 2026-12-10). Prompt lengths are OUR caps, not the makers': the pages
// read give no figure, so they are set low enough that detail is not
// lost and are marked so. A host that learns a maker's real limit
// changes the row here and nowhere else.
import type { Family } from "./prompt-types";

export type Limit = {
  /** Words after which the builder starts to drop low-value clauses. */
  softWords: number;
  /** Characters above which the builder refuses. */
  hardChars: number;
  /** Where the prompt figures come from. */
  basis: "ours";
  /** Clip length: a range, or the lengths offered one by one. */
  seconds?: { min: number; max: number } | { only: number[] };
  /** Ratios the family takes; any if absent. */
  aspects?: string[];
  /** Most references of each kind in one request. */
  refs?: { image: number; video: number; audio: number; all: number };
};

export const LIMITS: Record<Family, Limit> = {
  "seedance": { softWords: 300, hardChars: 4000, basis: "ours",
    seconds: { min: 4, max: 30 },
    refs: { image: 30, video: 10, audio: 10, all: 50 } },
  "kling": { softWords: 200, hardChars: 2500, basis: "ours",
    seconds: { min: 3, max: 30 },
    refs: { image: 10, video: 1, audio: 0, all: 11 } },
  "veo": { softWords: 150, hardChars: 1500, basis: "ours",
    seconds: { only: [4, 6, 8] }, aspects: ["16:9", "9:16"],
    refs: { image: 1, video: 0, audio: 0, all: 1 } },
  "wan": { softWords: 200, hardChars: 2000, basis: "ours",
    seconds: { min: 2, max: 30 },
    refs: { image: 10, video: 0, audio: 0, all: 10 } },
  "happy-wan": { softWords: 450, hardChars: 6000, basis: "ours",
    seconds: { min: 2, max: 45 },
    refs: { image: 50, video: 10, audio: 10, all: 70 } },
  "cinema-studio": { softWords: 250, hardChars: 4000, basis: "ours",
    seconds: { min: 4, max: 30 } },
  "minimax": { softWords: 250, hardChars: 3000, basis: "ours",
    seconds: { min: 4, max: 15 },
    refs: { image: 2, video: 0, audio: 0, all: 2 } },
  "gpt-image": { softWords: 250, hardChars: 6000, basis: "ours",
    refs: { image: 16, video: 0, audio: 0, all: 16 } },
  "nano-banana": { softWords: 200, hardChars: 4000, basis: "ours",
    refs: { image: 14, video: 0, audio: 0, all: 14 } },
  "seedream": { softWords: 150, hardChars: 3000, basis: "ours",
    refs: { image: 10, video: 0, audio: 0, all: 10 } },
};

/** Whether a clip length is one the family offers. */
export function secondsOk(f: Family, s: number): boolean {
  const l = LIMITS[f].seconds;
  if (l === undefined) return true;
  if ("only" in l) return l.only.includes(s);
  return s >= l.min && s <= l.max;
}

/** The lengths a family offers, in words, for a refusal message. */
export function secondsText(f: Family): string {
  const l = LIMITS[f].seconds;
  if (l === undefined) return "any";
  return "only" in l ? l.only.join(", ") : `${l.min} to ${l.max}`;
}

export const wordCount = (s: string): number =>
  s.trim() === "" ? 0 : s.trim().split(/\s+/).length;
