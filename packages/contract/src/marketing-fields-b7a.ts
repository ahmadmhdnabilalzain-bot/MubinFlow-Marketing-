// Field kinds shared by the results artifacts of unit b7a.
import { z } from "zod";
import { text } from "./primitives";

/** The value, or the template's "Not applicable:" and why. */
export function marketingOrNotApplicableB7a<T extends z.ZodType>(schema: T) {
  return z.union([schema, z.strictObject({ notApplicable: text(1, 500) })]);
}

/** The words a status light takes. */
export const MarketingLight = z.enum(["green", "amber", "red"]);

/** The six layers a diagnosis can name, in the packs' order. */
export const MarketingLayer = z.enum([
  "tracking", "traffic", "creative", "offer", "landing-page", "follow-up",
]);
