// Field kinds for the onboarding stage (unit b1).
import { z } from "zod";
import { text } from "./primitives";

/** A measure in a unit `MarketingUnit` lacks, such as minutes. */
export const MarketingLooseMeasure = z.strictObject({
  value: z.number(),
  unit: text(1, 40),
});
export type MarketingLooseMeasure = z.infer<typeof MarketingLooseMeasure>;
