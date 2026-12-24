// The operator's own settings: what the service charges and allows.
import { z } from "zod";
import { Money, Timestamp, text } from "./primitives";
import {
  MarketingClientId,
  MarketingRatePercent,
  MarketingSigner,
} from "./marketing-product-ids";

/** LEDGER 4k: two paid makes of a take at most; nothing allows a third. */
export const MARKETING_MOST_MAKES = 2;

const Tax = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("not-registered") }),
  z.strictObject({
    status: z.literal("registered"),
    number: text(1, 40),
    rate: MarketingRatePercent,
  }),
]);

const unit = z.number().min(0).max(1);

/** The operator's settings. One record for the service. The ledger
 * gives a default only for the first four (2, 2, 30 days, 7 days);
 * every other field is required. The settings hold no price: prices
 * are the owner's fixed table and outside talent plus 20% (4ml).
 * `transcriptThresholds.fail` is the share of words, 0 to 1, that may
 * differ from the script before an unsure transcript counts as a failed
 * one; a transcript passes only when it is the script word for word. */
export const MarketingOperatorSettings = z.strictObject({
  attemptsPerStep: z.number().int().min(1).max(MARKETING_MOST_MAKES)
    .default(MARKETING_MOST_MAKES),
  pieceCeilingFactor: z.number().int().min(1).default(2),
  masterKeptDays: z.number().int().min(1).default(30),
  batchWindowDays: z.number().int().min(1).default(7),
  batchMax: z.number().int().min(1).max(200),
  tax: Tax,
  retryMinutes: z.array(z.number().int().min(1)).min(1).max(6),
  minClassifierSureness: z.enum(["high", "medium"]),
  minViewerConfidence: unit,
  transcriptThresholds: z.strictObject({ fail: unit }),
  operatorClient: MarketingClientId,
  /** What sign-up takes (AED, plain price) before the study of a new
   * client starts, credited to its first order. Absent: no fee, and
   * the study starts at sign-up. The owner's decision. */
  studyFee: Money.refine((v) => Number(v) > 0,
    { message: "a fee above zero, or none" }).optional(),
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
