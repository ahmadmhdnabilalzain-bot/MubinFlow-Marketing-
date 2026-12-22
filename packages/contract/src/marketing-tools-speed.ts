// `site_speed`: the speed test of one page of the client's own site,
// for a view. Who may call it, and the shape of the ask, are data here.
import { z } from "zod";
import { MarketingClientId } from "./marketing-product-ids";
import { MARKETING_URL_CHARS } from "./marketing-bounds";

/** The roles that may call `site_speed`. */
export const MARKETING_SPEED_CALLERS = ["web-developer",
  "seo-specialist", "cro-specialist"] as const;

/** `site_speed`: an address of the client's own site and a view. */
export const MarketingSiteSpeedInput = z.strictObject({
  client: MarketingClientId,
  // bound: url: the longest address browsers carry
  address: z.httpUrl().max(MARKETING_URL_CHARS),
  view: z.enum(["mobile", "desktop"]),
});
export type MarketingSiteSpeedInput = z.infer<typeof MarketingSiteSpeedInput>;
