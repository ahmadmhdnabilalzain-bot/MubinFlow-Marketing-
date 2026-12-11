// Is the mark confused with a plain generic one? Compared at the full
// reference and at 32 px, where marks lose their detail and start to
// look alike.
import { GENERIC_MARKS, type Generic } from "./generic";
import { renderGray } from "./gray";
import { distance, phash } from "./hash";
import { REFERENCE_PX } from "./silhouette";
import type { Check } from "./types";

/** At or below this many differing bits two marks are the same shape.
 * Unrelated marks sit near 32; the five generic marks are 20 or more
 * from one another. */
export const CONFUSED_AT = 10;
const VIEWS = [REFERENCE_PX, 32] as const;

export type Match = { generic: string; view: number; distance: number };

async function hashes(svg: string) {
  return Promise.all(VIEWS.map(async (v) => phash(await renderGray(svg, v))));
}

/** The nearest generic mark in each view. */
export async function nearest(svg: string, set: Generic[]):
  Promise<Match[]> {
  const mine = await hashes(svg);
  const theirs = await Promise.all(set.map((g) => hashes(g.svg)));
  return VIEWS.map((view, i) => {
    const all = set.map((g, k) => ({ generic: g.id, view,
      distance: distance(mine[i]!, theirs[k]![i]!) }));
    return all.sort((a, b) => a.distance - b.distance)[0]!;
  });
}

export async function confusionCheck(svg: string,
  set: Generic[] = GENERIC_MARKS): Promise<Check> {
  const best = await nearest(svg, set);
  const hit = best.filter((m) => m.distance <= CONFUSED_AT);
  return { id: "confusion", title: "Confusion with generic marks",
    verdict: hit.length ? "failed" : "passed",
    summary: hit.length
      ? hit.map((m) => `looks like "${m.generic}" at ${m.view} px `
        + `(${m.distance} of 64 bits)`).join("; ")
      : `no generic mark within ${CONFUSED_AT} bits`,
    evidence: { confusedAt: CONFUSED_AT,
      compared: set.map((g) => g.id), nearest: best } };
}
