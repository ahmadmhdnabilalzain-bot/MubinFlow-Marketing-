import type { Place, Scored } from "./types";

export const MIN_REVIEWS = 10;
export const PRIOR_WEIGHT = 50;

/** Rating pulled towards the field's mean when reviews are few. */
export function adjustedRating(
  rating: number, reviews: number, mean: number,
): number {
  const m = PRIOR_WEIGHT;
  return (reviews / (reviews + m)) * rating + (m / (reviews + m)) * mean;
}

export function fieldMean(places: Place[]): number {
  if (!places.length) return 0;
  return places.reduce((n, p) => n + p.rating, 0) / places.length;
}

const SOURCE_KINDS = 3;

export function scorePlace(p: Place, mean: number): Scored {
  const adjusted = adjustedRating(p.rating, p.reviews ?? 0, mean) / 5;
  const standing = Math.min(1, new Set(p.seenIn).size / SOURCE_KINDS);
  const following = p.followers === null ? 0 :
    Math.min(1, Math.log10(p.followers + 1) / 7);
  const score = 0.7 * adjusted + 0.2 * standing + 0.1 * following;
  return { place: p, score: Math.round(score * 1000) / 1000,
    signals: { adjusted: round3(adjusted), standing: round3(standing),
      following: round3(following) } };
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

/** Gates: operating, enough reviews. Returns what stayed and why not. */
export function gate(places: Place[]): { kept: Place[]; notes: string[] } {
  const notes: string[] = [];
  const kept = places.filter((p) => {
    if (!p.operating) { notes.push("closed, left out"); return false; }
    if (p.reviews === null) {
      notes.push("review count unknown: kept, rating fully shrunk");
    } else if (p.reviews < MIN_REVIEWS) {
      notes.push(`fewer than ${MIN_REVIEWS} reviews, left out`);
      return false;
    }
    return true;
  });
  return { kept, notes };
}

export function rank(places: Place[]): Scored[] {
  const mean = fieldMean(places);
  return places.map((p) => scorePlace(p, mean))
    .sort((a, b) => b.score - a.score || a.place.id.localeCompare(b.place.id));
}
