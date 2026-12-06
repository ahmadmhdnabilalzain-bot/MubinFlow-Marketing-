// The one stand-in record the Arabic check still keeps: nothing in
// the contract says who set the on-screen Arabic of a file.
import { MarketingClientId, MarketingId, Timestamp } from "@payroll/contract";
import { z } from "zod";

// contract: missing. Whether the renderer set the on-screen Arabic of
// an asset's file. Key: the asset; create-only.
export const MarketingArabicLettering = z.strictObject({
  client: MarketingClientId, piece: MarketingId, asset: MarketingId,
  setByRenderer: z.boolean(), at: Timestamp,
});
export type MarketingArabicLettering =
  z.infer<typeof MarketingArabicLettering>;
