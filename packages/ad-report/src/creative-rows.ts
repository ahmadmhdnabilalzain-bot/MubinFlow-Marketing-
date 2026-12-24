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
   * known. TODO: no reader of the ad accounts fills it yet. */
  costPerResultBefore: z.number().nonnegative().nullable().optional(),
}).refine((r) => r.impressions === null || r.clicks === null
  || r.clicks <= r.impressions,
{ message: "clicks are more than impressions" });
export type CreativeRow = z.infer<typeof CreativeRow>;

export type CreativeNotRead = { what: string; why: string };
export type CreativeRows = { rows: CreativeRow[];
  notRead: CreativeNotRead[] };

/** Read raw rows; a bad row is listed, a repeated ad id is held. */
export function readCreativeRows(raw: unknown[]): CreativeRows {
  const out: CreativeRows = { rows: [], notRead: [] };
  const seen = new Set<string>();
  raw.forEach((c, i) => {
    const r = CreativeRow.safeParse(c);
    const what = `row ${i + 1}`;
    if (!r.success) {
      out.notRead.push({ what, why: r.error.issues[0]?.message
        ?? "the row is not valid" });
    } else if (seen.has(`${r.data.network}:${r.data.adId}`)) {
      out.notRead.push({ what, why: "the ad id repeats" });
    } else {
      seen.add(`${r.data.network}:${r.data.adId}`);
      out.rows.push(r.data);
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
