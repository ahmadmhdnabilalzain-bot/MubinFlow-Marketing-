import { KINDS, type Mix, type PackageId, type StudyFindings }
  from "./types";

export const POSTS: Record<PackageId, number> = {
  "three-a-week": 12, "six-a-week": 24,
};

/** The sold mixes (org/packages.json `perPeriod`): a reel is the
 * book's cinematic video, a picture its static post. */
export const BASE_MIX: Record<PackageId, Mix> = {
  "three-a-week": { reel: 3, motion: 3, carousel: 3, picture: 3 },
  "six-a-week": { reel: 6, motion: 6, carousel: 6, picture: 6 },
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

/** Why an id cannot be planned, or null: a record kept from an older
 * package size names a package that is not sold (LEDGER 5dj). */
export const packageFault = (pkg: string): string | null =>
  Object.hasOwn(POSTS, pkg) ? null : `the package "${pkg}" is no longer `
    + "sold: choose 12 or 24 pieces a month";

/** Move pieces from the kind the study needs least to the one it
 * needs most, one at a time, up to a fifth of the month. */
export function planMix(pkg: PackageId, f: StudyFindings = {}): Mix {
  const fault = packageFault(pkg);
  if (fault) throw new Error(fault);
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
