import { z } from "zod";
import { MarketingRef, marketingWhole } from "./marketing-fields";

/** What a hand-in says of each document it used: the version read, one
 * sentence in the receiver's own words on what was taken from it, or on
 * what is wrong with it (`wrong`, which goes back to its maker). */
export const MarketingUsedRows = z.array(z.strictObject({
  ref: MarketingRef,
  words: marketingWhole(),
  wrong: z.boolean().optional(),
  // bound: guard: the documents one task can use
})).max(40).optional();
export type MarketingUsedRows = z.infer<typeof MarketingUsedRows>;
