// Field kinds shared by the results artifacts of unit b7a.
import { z } from "zod";
import { text } from "./primitives";

/** A whole-number count: `{ value, unit: "count" }`. */
export const MarketingCount = z.strictObject({
  value: z.number().int().min(0),
  unit: z.literal("count"),
});
export type MarketingCount = z.infer<typeof MarketingCount>;

/** A measure in a unit `MarketingUnit` lacks (minutes, a count a week). */
export const MarketingLooseMeasure = z.strictObject({
  value: z.number(),
  unit: text(1, 40),
});
export type MarketingLooseMeasure = z.infer<typeof MarketingLooseMeasure>;

/** The value, or the template's "Not applicable:" and why. */
export function marketingOrNotApplicable<T extends z.ZodType>(schema: T) {
  return z.union([schema, z.strictObject({ notApplicable: text(1, 500) })]);
}

/** The words a status light takes. */
export const MarketingLight = z.enum(["green", "amber", "red"]);

/** The six layers a diagnosis can name, in the packs' order. */
export const MarketingLayer = z.enum([
  "tracking", "traffic", "creative", "offer", "landing-page", "follow-up",
]);
