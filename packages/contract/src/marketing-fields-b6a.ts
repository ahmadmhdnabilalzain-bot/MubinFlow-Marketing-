// Field kinds shared by the artifacts of unit b6a (paid media, email).
import { z } from "zod";
import { text } from "./primitives";

/** A stated "Not applicable: <why>" in place of a value. */
export const MarketingNotApplicable =
  z.strictObject({ notApplicable: text(1, 300) });

/** A value, or the stated reason it does not apply. */
export function marketingOrNotApplicable<T extends z.ZodType>(schema: T) {
  return z.union([schema, MarketingNotApplicable]);
}

/** A clock time, HH:MM, 24 hours. */
export const MarketingClock = z.string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/** A date and time, YYYY-MM-DD HH:MM, in Gulf time. */
export const MarketingGulfTime = z.string()
  .regex(/^\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d$/);

/** A measure whose unit `MarketingUnit` lacks (minutes, a count a week). */
export const MarketingLooseMeasure = z.strictObject({
  value: z.number(),
  unit: text(1, 40),
});
export type MarketingLooseMeasure = z.infer<typeof MarketingLooseMeasure>;
