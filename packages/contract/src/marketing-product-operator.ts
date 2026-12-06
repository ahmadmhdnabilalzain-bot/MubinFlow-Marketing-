// The operator's own settings: what the service charges and allows.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import {
  MarketingRatePercent,
  MarketingSigner,
} from "./marketing-product-ids";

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

/** The operator's settings as stored. It has no client: it is kept once
 * for the operator, with a version, and only an operator changes it. */
export const MarketingOperatorSettingsRecord = z.strictObject({
  version: z.number().int().min(1),
  settings: MarketingOperatorSettings,
  changedBy: MarketingSigner,
  changedAt: Timestamp,
}).refine((r) => r.changedBy.role === "operator",
  { message: "the operator changes it", path: ["changedBy", "role"] });
export type MarketingOperatorSettingsRecord =
  z.infer<typeof MarketingOperatorSettingsRecord>;
