// Field kinds shared by the artifacts of unit b7b.
import { z } from "zod";
import { text } from "./primitives";

/** A measured value whose unit `MarketingUnit` lacks (minutes, months). */
export const MarketingLooseMeasure = z.strictObject({
  value: z.number(),
  unit: text(1, 40),
});
export type MarketingLooseMeasure = z.infer<typeof MarketingLooseMeasure>;

/** A clock time of day, HH:MM, 24 hours. */
export const MarketingClock = z.string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/** A date and time of day, YYYY-MM-DD hh:mm. */
export const MarketingDateTime = z.string()
  .regex(/^\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d$/);

/** A green, amber or red status. */
export const MarketingRag = z.enum(["green", "amber", "red"]);
export type MarketingRag = z.infer<typeof MarketingRag>;
