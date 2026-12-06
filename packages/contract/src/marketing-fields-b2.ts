// Field kinds shared by the strategy artifacts of unit b2.
import { z } from "zod";
import { text } from "./primitives";

/** A measured value whose unit is free text (minutes, a year, a week). */
export const MarketingLooseMeasure = z.strictObject({
  value: z.number(),
  unit: text(1, 40),
});
export type MarketingLooseMeasure = z.infer<typeof MarketingLooseMeasure>;

/** A range of one unit, low to high. */
export const MarketingRange = z.strictObject({
  low: z.number(),
  high: z.number(),
  unit: text(1, 40),
}).refine((r) => r.low <= r.high,
  { message: "the low end is not above the high end", path: ["high"] });
export type MarketingRange = z.infer<typeof MarketingRange>;

/** A day of the week, lower case. */
export const MarketingWeekday = z.enum([
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday",
  "sunday",
]);
export type MarketingWeekday = z.infer<typeof MarketingWeekday>;

/** A list of at least one short text. */
export function marketingTextList(max = 300) {
  return z.array(text(1, max)).min(1);
}
