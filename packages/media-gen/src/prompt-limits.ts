// What each model family takes: length of prompt, clip length, ratios.
// Clip lengths and ratios are the host catalogue's (model-facts.md,
// 2026-12-10). Prompt lengths are marked by `basis`: "maker" where the
// maker's own API page states the cap, "ours" where no figure was
// found and the cap is set low enough that detail is not lost.
// A host that learns a maker's real limit changes the row here and
// nowhere else.
import { falChoices } from "./fal-ops";
import type { Family } from "./prompt-types";

export type Limit = {
  /** Words after which the builder starts to drop low-value clauses. */
  softWords: number;
  /** Characters above which the builder refuses. */
  hardChars: number;
  /** Where the prompt figures come from. */
  basis: "ours" | "maker";
  /** Cap for a prompt not in English, where the maker sets one. */
  otherChars?: number;
  /** The length the maker advises, below the hard cap, if it says. */
  advisedChars?: number;
  /** Clip length: a range, or the lengths offered one by one. */
  seconds?: { min: number; max: number } | { only: number[] };
  /** Ratios the family takes; any if absent. */
  aspects?: string[];
  /** Most references of each kind in one request. */
  refs?: { image: number; video: number; audio: number; all: number };
  /** Roles a reference may take, when the maker names them. */
  refRoles?: ("reference" | "first-frame" | "last-frame")[];
  /** Clip lengths by model version, where versions differ. */
  versions?: Record<string, { min: number; max: number }>;
};

export const LIMITS: Record<Family, Limit> = {
  // fal's smallest endpoint cap (road page); 300 words is our advice
  "muse": { softWords: 300, hardChars: 31_964, basis: "maker",
    seconds: { min: 4, max: 30 }, aspects: ["16:9", "9:16", "4:3", "3:4",
      "1:1", "21:9"],
    refs: { image: 20, video: 5, audio: 5, all: 30 } },
  // the maker's cap (road page); 450 words is our own advice
  "happy-wan": { softWords: 450, hardChars: 25_000, basis: "maker",
    seconds: { min: 2, max: 45 },
    // fal's list for text, image and reference (road page, 2026-12-23)
    aspects: ["16:9", "9:16", "4:3", "3:4", "1:1", "21:9", "adaptive"],
    refs: { image: 50, video: 10, audio: 10, all: 70 } },
  "nano-banana": { softWords: 200, hardChars: 4000, basis: "ours",
    // fal's list; the maker's own API also takes custom ones such as 2:1
    aspects: ["auto", "21:9", "16:9", "3:2", "4:3", "5:4", "1:1", "4:5",
      "3:4", "2:3", "9:16", "4:1", "1:4", "8:1", "1:8"],
    refs: { image: 14, video: 0, audio: 0, all: 14 } },
  // fal's two endpoint pages (2026-12-24); no prompt cap is stated
  "flux": { softWords: 300, hardChars: 4000, basis: "ours",
    // the one list: fal's schema, which the sizing reads through here
    aspects: falChoices("blackforestlabs/flux-3.1/text-to-image",
      "aspect_ratio"),
    refs: { image: 10, video: 0, audio: 0, all: 10 } },
  // the maker's page and fal's (2026-12-24); no prompt cap is stated
  "muse-image": { softWords: 300, hardChars: 4000, basis: "ours",
    refs: { image: 10, video: 0, audio: 0, all: 10 } },
};

// Any letter outside the Latin script counts as "other language".
// The maker mixes by a weighted sum it does not publish, so one such
// letter takes the lower cap: safe, not exact (a maker page).
const OTHER = /[^\u0000-\u024F\s\p{P}\p{N}\p{S}]/u;

/** The hard cap for this text: the other-language cap if it has one. */
export function hardCharsFor(f: Family, text: string): number {
  const l = LIMITS[f];
  return l.otherChars !== undefined && OTHER.test(text)
    ? l.otherChars : l.hardChars;
}

/** Whether a clip length is one the family offers. */
export function secondsOk(f: Family, s: number, version?: string):
boolean {
  const v = version === undefined ? undefined
    : LIMITS[f].versions?.[version];
  if (v !== undefined) return s >= v.min && s <= v.max;
  const l = LIMITS[f].seconds;
  if (l === undefined) return true;
  if ("only" in l) return l.only.includes(s);
  return s >= l.min && s <= l.max;
}

/** The lengths a family offers, in words, for a refusal message. */
export function secondsText(f: Family, version?: string): string {
  const v = version === undefined ? undefined
    : LIMITS[f].versions?.[version];
  if (v !== undefined) return `${v.min} to ${v.max}`;
  const l = LIMITS[f].seconds;
  if (l === undefined) return "any";
  return "only" in l ? l.only.join(", ") : `${l.min} to ${l.max}`;
}

export const wordCount = (s: string): number =>
  s.trim() === "" ? 0 : s.trim().split(/\s+/).length;
