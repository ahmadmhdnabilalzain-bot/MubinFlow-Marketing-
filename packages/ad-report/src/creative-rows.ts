// One row per ad (not per campaign day): what one creative did, with
// the traits it was made with (hook, call to action, picture, family).
// A count the network did not give is `null`, never 0, so "no sales"
// differs from "not reported". Rows that cannot be read are listed
// apart with the reason.
import { z } from "zod";
import { NETWORKS } from "./schema";

const Count = z.number().int().nonnegative().nullable();
const Trait = z.string().min(1).max(60);

/** Trait names a variant can carry (read back from the variant labels). */
export const TRAIT_NAMES = ["hook", "cta", "picture", "family"] as const;
export type TraitName = (typeof TRAIT_NAMES)[number];

export const CreativeRow = z.strictObject({
  adId: z.string().min(1).max(100),
  network: z.enum(NETWORKS),
  /** The label of the variant the ad was made from, if known. */
  variantId: z.string().max(100).nullable(),
  traits: z.partialRecord(z.enum(TRAIT_NAMES), Trait),
  spend: z.number().nonnegative().nullable(),
  currency: z.string().regex(/^[A-Z]{3}$/),
  impressions: Count,
  clicks: Count,
  conversions: Count,
  /** Average times one person saw the ad; null when not reported. */
  frequency: z.number().nonnegative().nullable(),
  /** Cost per result over the 7 days before; null or absent when not
   * known. Filled from the reader's earlier rows. */
  costPerResultBefore: z.number().nonnegative().nullable().optional(),
}).refine((r) => r.impressions === null || r.clicks === null
  || r.clicks <= r.impressions,
{ message: "clicks are more than impressions" });
export type CreativeRow = z.infer<typeof CreativeRow>;

export type CreativeNotRead = { what: string; why: string };
export type CreativeRows = { rows: CreativeRow[];
  notRead: CreativeNotRead[] };

const key = (r: CreativeRow) => `${r.network}:${r.adId}`;

/** Each earlier row's cost per result; a bad one is listed. */
function costsBefore(before: unknown[], out: CreativeRows) {
  const costs = new Map<string, number | null>();
  before.forEach((c, i) => {
    const r = CreativeRow.safeParse(c);
    if (!r.success) {
      out.notRead.push({ what: `earlier row ${i + 1}`,
        why: r.error.issues[0]?.message ?? "the row is not valid" });
      return;
    }
    const { spend, conversions } = r.data;
    costs.set(key(r.data), spend !== null && conversions
      ? spend / conversions : null);
  });
  return costs;
}

/** Read raw rows; a bad row is listed, a repeated ad id is held.
 * `before` is the same ads over the 7 days before. TODO: no live
 * per-ad account reader hands it over yet. */
export function readCreativeRows(raw: unknown[],
  before: unknown[] = []): CreativeRows {
  const out: CreativeRows = { rows: [], notRead: [] };
  const earlier = costsBefore(before, out);
  const seen = new Set<string>();
  raw.forEach((c, i) => {
    const r = CreativeRow.safeParse(c);
    const what = `row ${i + 1}`;
    if (!r.success) {
      out.notRead.push({ what, why: r.error.issues[0]?.message
        ?? "the row is not valid" });
    } else if (seen.has(key(r.data))) {
      out.notRead.push({ what, why: "the ad id repeats" });
    } else {
      seen.add(key(r.data));
      const was = earlier.get(key(r.data));
      out.rows.push(was === undefined ? r.data
        : { ...r.data, costPerResultBefore: was });
    }
  });
  return out;
}

/** Clicks over impressions; null when either is unknown or zero. */
export function ctr(r: CreativeRow): number | null {
  if (r.impressions === null || r.clicks === null) return null;
  return r.impressions > 0 ? r.clicks / r.impressions : null;
}

/** Conversions over clicks; null unless both were reported. */
export function cvr(r: CreativeRow): number | null {
  if (r.clicks === null || r.conversions === null) return null;
  return r.clicks > 0 ? r.conversions / r.clicks : null;
}

/** Spend per conversion; null with no conversions or no spend figure. */
export function cpa(r: CreativeRow): number | null {
  if (r.spend === null || r.conversions === null) return null;
  return r.conversions > 0 ? r.spend / r.conversions : null;
}
