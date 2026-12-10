// Scoring of a creator against a brief: fit, audience, past results,
// and the permit. Plain arithmetic, no model; each part is 0 to 100.
import {
  CREATOR_WEIGHTS, CreatorBrief, type CreatorRecord, type CreatorScore,
  type PermitLookup, type PermitState,
} from "./creator-types";

const low = (xs: string[]) => xs.map((x) => x.toLowerCase());
const share = (want: string[], have: string[]) => {
  const h = new Set(low(have));
  const w = low(want);
  return w.filter((x) => h.has(x)).length / w.length;
};
const round = (n: number) => Math.round(n * 10) / 10;

/** Fit: niche and language overlap, platform match. */
export function creatorFit(c: CreatorRecord, b: CreatorBrief): number {
  const platform = b.platform === undefined || b.platform === c.platform
    ? 1 : 0;
  return round(100 * (0.5 * share(b.niches, c.niches)
    + 0.3 * share(b.language, c.language) + 0.2 * platform));
}

/** Audience: UAE share weighted with engagement (6% reads as full). */
export function creatorAudience(c: CreatorRecord): number {
  const eng = Math.min(1, c.engagement / 0.06);
  return round(100 * (0.6 * c.audienceUae + 0.4 * eng));
}

/** Results: conversions per spend against the target; with no target,
 * any conversion rate over 1% of reach reads as full. No history: 0. */
export function creatorResults(c: CreatorRecord, b: CreatorBrief): number {
  if (c.results.length === 0) return 0;
  const spend = c.results.reduce((s, r) => s + r.spend, 0);
  const conv = c.results.reduce((s, r) => s + r.conversions, 0);
  const reach = c.results.reduce((s, r) => s + r.reach, 0);
  if (b.targetCpa !== undefined) {
    if (conv === 0) return 0;
    return round(100 * Math.min(1, b.targetCpa / (spend / conv)));
  }
  return reach === 0 ? 0 : round(100 * Math.min(1, conv / reach / 0.01));
}

/** The permit state for a creator: by id only, through the lookup. */
export function creatorPermit(c: CreatorRecord,
  look: PermitLookup): PermitState {
  return c.permit === undefined ? "missing" : look(c.permit);
}

/** The whole score. A creator is usable only with a valid permit. */
export function scoreCreator(c: CreatorRecord, b: CreatorBrief,
  look: PermitLookup): CreatorScore {
  const fit = creatorFit(c, b);
  const audience = creatorAudience(c);
  const results = creatorResults(c, b);
  const permit = creatorPermit(c, look);
  const total = round(fit * CREATOR_WEIGHTS.fit
    + audience * CREATOR_WEIGHTS.audience
    + results * CREATOR_WEIGHTS.results);
  const why: string[] = [];
  if (permit !== "valid") why.push(`permit ${permit}`);
  if (c.results.length === 0) why.push("no past results");
  return { fit, audience, results, permit, total,
    usable: permit === "valid", why };
}
