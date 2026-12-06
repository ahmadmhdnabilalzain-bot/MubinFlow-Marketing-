// The shapes of what each method takes. Nothing is read from an input
// before it has passed its schema.
import { MarketingClientId, MarketingCostSource, MarketingUsdMicros,
  MarketingStepId } from "@payroll/contract";
import { z } from "zod";

const id = z.uuid();
const text = (max: number) => z.string().min(1).max(max);
const client = MarketingClientId;
const period = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
const money = z.string().regex(/^\d{1,9}\.\d{2}$/);

/** A cost to record. */
export const MarketingCostIn = z.object({
  client, provider: text(60), cost: MarketingUsdMicros,
  source: z.object({ type: MarketingCostSource, id }),
  piece: id.optional(),
});
/** A request to attempt a step. */
export const MarketingAttemptIn = z.object({
  client, piece: id, step: MarketingStepId,
  callEstimate: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  releaseId: z.string().max(80).optional(),
});
/** A piece to settle. */
export const MarketingSettleIn = z.object({ client, piece: id });
/** A month to report. */
export const MarketingPositionIn = z.object({ client, period });
/** Balances to advise against. */
export const MarketingFundingIn = z.object({ client, period,
  balances: z.array(z.object({ provider: text(60),
    balance: MarketingUsdMicros })).max(200) });

/** A plan approval. */
export const MarketingPlanIn = z.object({
  session: text(120), client, id, period, cardRef: text(120),
  documents: z.array(z.object({ artifact: text(60),
    version: z.number().int().min(1) })).max(50),
  standingReleases: z.array(text(120)).max(50),
});
/** A top-up. */
export const MarketingTopUpIn = z.object({
  session: text(120), client, id, period, cardRef: text(120),
  reason: text(300), pieces: z.array(z.object({ id: text(80),
    estimate: MarketingUsdMicros })).min(1).max(200),
});
/** A refund. */
export const MarketingRefundIn = z.object({
  session: text(120), client, charge: id, amount: money,
  reason: text(300), creditNote: text(40),
});
/** A provider event. */
export const MarketingEventIn = z.object({
  payload: text(20_000), signature: text(500),
});
/** A renewal notice. */
export const MarketingRenewalIn = z.object({
  client, period, daysBefore: z.number().int().min(0).max(365),
  ownerUserId: text(80).optional(),
});
/** A plan to look up. */
export const MarketingPlanStateIn = z.object({ client, period });
