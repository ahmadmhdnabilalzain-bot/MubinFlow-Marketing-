// The video split of a package-2 order (LEDGER 5dj): of its 12
// videos a month the client chooses how many are motion reels and how
// many cinematic reels, any split that adds up; 6 and 6 when they do
// not choose. Kept beside the order's facts; the calendar, the cost
// estimate and the capacity check all read it.
import type { ServiceRecords } from "./records";
import type { Mix } from "./social-calendar";

export const SPLIT = "social-split";
export const VIDEOS = 12;
const key = (c: string, o: string) => `${c}/${o}`;

export type Split = { motion: number; cinematic: number };

/** Why a split is refused, in words, or null. */
export function splitFault(motion: number, cinematic: number,
  total = VIDEOS): string | null {
  const whole = (n: number) => Number.isInteger(n) && n >= 0;
  if (!whole(motion) || !whole(cinematic)) {
    return "Choose a whole number of reels for each kind.";
  }
  return motion + cinematic === total ? null
    : `Your motion and cinematic reels must add up to ${total}; `
      + `you chose ${motion + cinematic}.`;
}

/** The mix with the client's split in place of the default. A split
 * that does not add up to the mix's videos (one kept from an older
 * package size) is left out, so the month never changes its count. */
export const withSplit = (mix: Partial<Mix> | undefined,
  s: Split | undefined): Partial<Mix> | undefined =>
  mix && s && s.motion + s.cinematic
    === (mix.motion ?? 0) + (mix.cinematic ?? 0)
    ? { ...mix, motion: s.motion, cinematic: s.cinematic } : mix;

export async function splitOf(r: ServiceRecords, client: string,
  order: string): Promise<Split | undefined> {
  return r.get<Split>(SPLIT, key(client, order));
}

export type Chosen = { ok: true; split: Split }
  | { ok: false; message: string };

/** Keeps the split the client chose, or refuses it in words. */
export async function setSplit(r: ServiceRecords, client: string,
  order: string, motion: number, cinematic: number): Promise<Chosen> {
  const why = splitFault(motion, cinematic);
  if (why) return { ok: false, message: why };
  await r.put(SPLIT, key(client, order), { motion, cinematic });
  return { ok: true, split: { motion, cinematic } };
}
