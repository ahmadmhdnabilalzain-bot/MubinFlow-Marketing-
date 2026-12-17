import { KINDS, type Mix, type PackageId, type StudyFindings }
  from "./types";

export const POSTS: Record<PackageId, number> = {
  "twice-a-week": 9, "four-a-week": 17, daily: 30,
};

/** Starting mixes, from skills/costing-analyst/examples/package-*.md
 * (films there are split into reels and motion graphics). */
export const BASE_MIX: Record<PackageId, Mix> = {
  "twice-a-week": { reel: 3, motion: 1, carousel: 2, picture: 3 },
  "four-a-week": { reel: 6, motion: 2, carousel: 4, picture: 5 },
  daily: { reel: 11, motion: 4, carousel: 7, picture: 8 },
};

export const FILM_SECONDS = 20;
export const SLIDES = 5;
/** Frames in one story: a short run of 9:16 stills. */
export const STORY_FRAMES = 3;

/** Share of a package that the study may move, at most. */
const MOVE_SHARE = 0.2;

function need(k: keyof Mix, f: StudyFindings): number {
  const weak = f.rivalWeakness?.[k] ?? 0;
  return weak + (f.clientGaps?.includes(k) ? 0.5 : 0);
}

/** Move pieces from the kind the study needs least to the one it
 * needs most, one at a time, up to a fifth of the month. */
export function planMix(pkg: PackageId, f: StudyFindings = {}): Mix {
  const mix: Mix = { ...BASE_MIX[pkg] };
  const budget = Math.floor(POSTS[pkg] * MOVE_SHARE);
  for (let i = 0; i < budget; i++) {
    const order = [...KINDS].sort((a, b) => need(b, f) - need(a, f));
    const to = order[0]!;
    const from = [...order].reverse().find((k) =>
      k !== to && mix[k] > (k === "motion" ? 1 : 0)
      && need(k, f) < need(to, f));
    if (!from) break;
    mix[from]--; mix[to]++;
  }
  return mix;
}

export const total = (m: Mix) => KINDS.reduce((s, k) => s + m[k], 0);
