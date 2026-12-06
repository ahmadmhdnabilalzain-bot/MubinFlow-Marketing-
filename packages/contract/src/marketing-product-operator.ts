// The operator's own settings: what the service charges and allows.
import { z } from "zod";
import { MarketingRatePercent } from "./marketing-product-ids";
import { text } from "./primitives";

const Tax = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("not-registered") }),
  z.strictObject({
    status: z.literal("registered"),
    number: text(1, 40),
    rate: MarketingRatePercent,
  }),
]);

/** The operator's settings. One record for the service. */
export const MarketingOperatorSettings = z.strictObject({
  multiplier: z.number().int().min(1).default(3),
  attemptsPerStep: z.number().int().min(1).default(2),
  pieceCeilingFactor: z.number().int().min(1).default(2),
  masterKeptDays: z.number().int().min(1).default(30),
  batchWindowDays: z.number().int().min(1).default(7),
  tax: Tax,
});
export type MarketingOperatorSettings =
  z.infer<typeof MarketingOperatorSettings>;
