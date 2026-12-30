// What the gate leaves on record for a piece: its status and the
// result of each check, kept under the piece's id (or the action's).
import {
  MARKETING_RUNAWAY_CHARS, MarketingSigner,
} from "@payroll/contract";
import { z } from "zod";

/** A client's yes our own check could not finish: who,
 * from which screen, and exactly what was shown. */
export const MarketingKept = z.strictObject({
  signer: MarketingSigner,
  screen: z.enum(["queue", "batch"]),
  batch: z.string().max(120).optional(),
  max: z.number().int().optional(),
  pairs: z.array(z.strictObject({ action: z.string().max(120),
    hash: z.string().max(64) })).max(1000),
  at: z.string().max(40),
  tried: z.string().max(40).optional(),
});
export type MarketingKept = z.infer<typeof MarketingKept>;

export const MarketingGateRecord = z.strictObject({
  id: z.string().min(1).max(120),
  client: z.string().min(1).max(120),
  status: z.enum(["released", "held", "left-out"]),
  held: z.string().max(MARKETING_RUNAWAY_CHARS).optional(),
  clientNote: z.string().max(MARKETING_RUNAWAY_CHARS).optional(),
  at: z.string().min(1).max(40),
  kept: MarketingKept.optional(),
  records: z.array(z.strictObject({
    check: z.enum(["reader-panel", "arabic-check", "stranger-test"]),
    at: z.string().max(40),
    verdict: z.enum(["passed", "failed", "unsure", "refused",
      "refused-risky"]),
    summary: z.string().max(MARKETING_RUNAWAY_CHARS),
  })).max(20),
});
export type MarketingGateRecord = z.infer<typeof MarketingGateRecord>;
