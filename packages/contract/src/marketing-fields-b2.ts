// Field kinds shared by the strategy artifacts of unit b2.
import { z } from "zod";
import { text } from "./primitives";

/** A range of one unit, low to high. */
export const MarketingRange = z.strictObject({
  low: z.number(),
  high: z.number(),
  unit: text(1, 40),
}).refine((r) => r.low <= r.high,
  { message: "the low end is not above the high end", path: ["high"] });
export type MarketingRange = z.infer<typeof MarketingRange>;

/** A list of at least one short text. */
export function marketingTextList(max = 300) {
  return z.array(text(1, max)).min(1);
}
