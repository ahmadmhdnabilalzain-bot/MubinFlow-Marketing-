// One day of one campaign's paid results, in one shape for every ad
// platform that gives them (CB20 writes it; the spend watcher reads
// it). Money is in major units of `currency` (12.5 is twelve and a
// half dirhams), never minor units. A count the platform did not give
// is `null`, never 0: the watcher must tell "no conversions" from
// "conversions not reported".
import { z } from "zod";
import { MARKETING_RUNAWAY_CHARS } from "./primitives";

/** The platforms that give this shape. */
export const AD_SPEND_PLATFORMS = ["meta", "tiktok", "google",
  "youtube", "snapchat", "linkedin", "x", "reddit"] as const;

const Count = z.number().int().nonnegative().nullable();

export const AdSpendRow = z.strictObject({
  /** The UTC calendar day, `YYYY-MM-DD`. */
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  platform: z.enum(AD_SPEND_PLATFORMS),
  // bound: id
  campaignId: z.string().min(1).max(100),
  campaignName: z.string().max(MARKETING_RUNAWAY_CHARS),
  /** Money spent that day, in major units. */
  spend: z.number().nonnegative(),
  /** ISO 4217 code, upper case (AED, USD). */
  currency: z.string().regex(/^[A-Z]{3}$/),
  impressions: Count,
  clicks: Count,
  /** The platform's own count of conversions; `null` if not given. */
  conversions: Count,
});
export type AdSpendRow = z.infer<typeof AdSpendRow>;

/** The rows of one read, and what could not be read. */
export const AdSpendRead = z.strictObject({
  platform: z.enum(AD_SPEND_PLATFORMS),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  rows: z.array(AdSpendRow),
  /** What was not read and why (never shown as 0). */
  notRead: z.array(z.strictObject({ what: z.string(),
    why: z.string() })),
});
export type AdSpendRead = z.infer<typeof AdSpendRead>;
