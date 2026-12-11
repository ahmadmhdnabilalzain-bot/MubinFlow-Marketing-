// Scoring of a creator against a brief: fit, audience, past results,
// and the permit. Plain arithmetic, no model; each part is 0 to 100.
import {
  MARKETING_CREATOR_WEIGHTS, MarketingCreatorBrief,
  type MarketingCreatorRecord, type MarketingCreatorScore,
  type MarketingPermitLookup, type MarketingPermitState,
} from "./creator-types";

const low = (xs: string[]) => xs.map((x) => x.toLowerCase());
const share = (want: string[], have: string[]) => {
  const h = new Set(low(have));
  const w = low(want);
  return w.filter((x) => h.has(x)).length / w.length;
};
const round = (n: number) => Math.round(n * 10) / 10;

/** Fit: niche and language overlap, platform match. */
export function marketingCreatorFit(c: MarketingCreatorRecord,
  b: MarketingCreatorBrief): number {
  const platform = b.platform === undefined || b.platform === c.platform
    ? 1 : 0;
  return round(100 * (0.5 * share(b.niches, c.niches)
    + 0.3 * share(b.language, c.language) + 0.2 * platform));
}

/** Audience: UAE share weighted with engagement (6% reads as full). */
export function marketingCreatorAudience(c: MarketingCreatorRecord): number {
  const eng = Math.min(1, c.engagement / 0.06);
  return round(100 * (0.6 * c.audienceUae + 0.4 * eng));
}

/** Results: conversions per spend against the target; with no target,
 * any conversion rate over 1% of reach reads as full. No history: 0. */
export function marketingCreatorResults(c: MarketingCreatorRecord,
  b: MarketingCreatorBrief): number {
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
export function marketingCreatorPermit(c: MarketingCreatorRecord,
  look: MarketingPermitLookup): MarketingPermitState {
  return c.permit === undefined ? "missing" : look(c.permit);
}

/** The whole score. A creator is usable only with a valid permit. */
export function marketingScoreCreator(c: MarketingCreatorRecord,
  b: MarketingCreatorBrief,
  look: MarketingPermitLookup): MarketingCreatorScore {
  const fit = marketingCreatorFit(c, b);
  const audience = marketingCreatorAudience(c);
  const results = marketingCreatorResults(c, b);
  const permit = marketingCreatorPermit(c, look);
  const total = round(fit * MARKETING_CREATOR_WEIGHTS.fit
    + audience * MARKETING_CREATOR_WEIGHTS.audience
    + results * MARKETING_CREATOR_WEIGHTS.results);
  const why: string[] = [];
  if (permit !== "valid") why.push(`permit ${permit}`);
  if (c.results.length === 0) why.push("no past results");
  return { fit, audience, results, permit, total,
    usable: permit === "valid", why };
}
