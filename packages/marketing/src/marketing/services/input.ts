// The shapes of what each method takes. Nothing is read from an input
// before it has passed its schema. There are two kinds of string. One
// has a shape of its own in the contract (an id, a slug, a reference, a
// member of a closed list, a timestamp, a decimal): it is checked by
// that shape and by nothing else. Every other string is free text, and
// gets the whole card rule (`free`).
import {
  MarketingArtifactId, MarketingClientId, MarketingCostKind,
  MarketingCostSource, MarketingOrderId,
  MarketingFileRef, MarketingMediaKind, MarketingMediaStep,
  MarketingStandingReleaseRecordId, MarketingStepId, MarketingUsdMicros,
  marketingLooksLikeCardNumber,
  MarketingPeriod, MarketingPlatformId, MarketingJobSizing,
} from "@payroll/contract";
import { z } from "zod";

/** The message of an issue raised because text could hold a card. */
export const MARKETING_CARD_ISSUE = "card-number-refused";

// Free text: any string without a shape of its own.
const free = (max: number) => z.string().min(1).max(max)
  .refine((v) => !marketingLooksLikeCardNumber(v),
    { message: MARKETING_CARD_ISSUE });

// Shapes. Ids: the contract's UUID. Slugs, references, tokens: ASCII.
const id = z.uuid();
const client = MarketingClientId;
const period = MarketingPeriod;
const money = z.string().regex(/^\d{1,9}\.\d{2}$/);
const slug = z.string().regex(/^[a-z][a-z0-9-]{0,59}$/);
const token = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,119}$/);
const userId = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.@:-]{0,79}$/);
const cardRef = z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{3,79}$/);
const modelId = z.string().regex(/^[A-Za-z][A-Za-z0-9._-]{0,79}$/);
const when = z.iso.datetime();

/** A cost to record. Free: none. */
export const MarketingCostIn = z.object({
  client, provider: slug, cost: MarketingUsdMicros,
  source: z.object({ type: MarketingCostSource, id }),
  piece: id.optional(),
  task: id.optional(),
  agent: slug.optional(),
  artifact: slug.optional(),
  version: z.number().int().min(1).optional(),
  /** The order the call belongs to, and what it is for (LEDGER 4lt). */
  order: MarketingOrderId.optional(),
  kind: MarketingCostKind.optional(),
});
/** A request to attempt a step. Free: none. */
export const MarketingAttemptIn = z.object({
  client, piece: id, step: MarketingStepId,
  callEstimate: z.number().int().min(0).max(Number.MAX_SAFE_INTEGER),
  releaseId: id.optional(),
});
/** A piece to settle. Free: none. */
export const MarketingSettleIn = z.object({ client, piece: id });
/** A month to report. Free: none. */
export const MarketingPositionIn = z.object({ client, period });
/** Balances to advise against. Free: none. */
export const MarketingFundingIn = z.object({ client, period,
  balances: z.array(z.object({ provider: slug,
    balance: MarketingUsdMicros })).max(200) });

/** A plan approval. Free: none. */
export const MarketingPlanIn = z.object({
  session: token, client, id, period, cardRef,
  documents: z.array(z.object({ artifact: MarketingArtifactId,
    version: z.number().int().min(1) })).max(50),
  standingReleases: z.array(MarketingStandingReleaseRecordId).max(50),
});
/** A top-up. Free: reason. */
export const MarketingTopUpIn = z.object({
  session: token, client, id, period, cardRef,
  reason: free(300), pieces: z.array(z.object({ id,
    item: slug })).min(1).max(200),
});
/** A provider event: the payload is the provider's own signed text,
 * passed to the port and never kept; it is not free text. */
export const MarketingEventIn = z.object({
  payload: z.string().min(1).max(20_000),
  signature: z.string().regex(/^[A-Za-z0-9+/=_-]{1,500}$/),
});
/** A renewal notice. Free: none. */
export const MarketingRenewalIn = z.object({
  client, period, daysBefore: z.number().int().min(0).max(365),
  ownerUserId: userId.optional(),
});
/** A plan to look up. Free: none. */
export const MarketingPlanStateIn = z.object({ client, period });
export const MarketingClientIn = z.object({ client });
export const MarketingWithdrawIn = z.object({ session: token, client, id });

/** A step to start: the check and the job in one write. Free:
 * job.component. */
export const MarketingStartIn = z.object({
  client, piece: id, step: MarketingStepId, releaseId: id.optional(),
  /** Where the piece will show (4i). When given, the right size on the
   * job must be the one the stored ceilings of these places work out. */
  destinations: z.array(z.object({ platform: MarketingPlatformId,
    placement: z.string().min(1).max(80) })).min(1).optional(),
  job: z.object({ id, step: MarketingMediaStep, component: free(80),
    kind: MarketingMediaKind, provider: slug, model: modelId,
    requestSheet: MarketingFileRef,
    asked: z.record(z.string(), z.unknown()),
    rightSize: z.record(z.string(), z.unknown()),
    estimate: MarketingUsdMicros, createdAt: when,
    /** How the size was worked out by kind of output (4i). When given,
     * the right size on the job must be the one its destinations'
     * stated ceilings work out from the size asked. */
    sizing: MarketingJobSizing.optional(),
    /** The task that made the job, for the bounds on a task. */
    task: id.optional() }),
});
