// Who set the Arabic lettering on a picture: only the renderer may.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingClientId } from "./marketing-product-ids";

/** Who set the on-screen Arabic of an asset. Key: the asset. Never
 * changed. */
export const MarketingArabicLettering = z.strictObject({
  client: MarketingClientId,
  piece: MarketingId,
  asset: MarketingId,
  setByRenderer: z.boolean(),
  at: Timestamp,
});
export type MarketingArabicLettering =
  z.infer<typeof MarketingArabicLettering>;
