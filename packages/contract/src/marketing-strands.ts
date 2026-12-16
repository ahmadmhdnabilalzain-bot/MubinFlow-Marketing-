// The five strands of the search service (LEDGER 4kw): SEO, GEO, AEO,
// AIO and SXO. Internal names; no result is promised for any of them.
import { z } from "zod";

export const MARKETING_STRANDS = ["SEO", "GEO", "AEO", "AIO", "SXO"] as const;
export const MarketingStrand = z.enum(MARKETING_STRANDS);
export type MarketingStrand = z.infer<typeof MarketingStrand>;

/** True when the rows name each of the five strands once. */
export const marketingHasEveryStrand = (
  rows: readonly { strand: string }[],
) => rows.length === MARKETING_STRANDS.length
  && MARKETING_STRANDS.every((s) => rows.some((r) => r.strand === s));
