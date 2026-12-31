// One row of spend: one network, one campaign, one day. Money is in
// major units of `currency`. A count the network did not give is
// `null`, never 0, so "no conversions" differs from "not reported".
import { z } from "zod";

export const NETWORKS = ["meta", "google", "tiktok", "snapchat",
  "linkedin"] as const;
export type Network = (typeof NETWORKS)[number];

const Count = z.number().int().nonnegative().nullable();
const Money = z.number().nonnegative().nullable();

export const DailySpend = z.strictObject({
  /** The UTC calendar day, `YYYY-MM-DD`. */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  network: z.enum(NETWORKS),
  campaignId: z.string().min(1).max(100),
  campaignName: z.string().max(300).nullable(),
  spend: z.number().nonnegative(),
  /** ISO 4217 code, upper case. */
  currency: z.string().regex(/^[A-Z]{3}$/),
  impressions: Count,
  clicks: Count,
  conversions: Count,
  /** The network's own value of its conversions, if it gave one. */
  conversionValue: Money,
});
export type DailySpend = z.infer<typeof DailySpend>;
