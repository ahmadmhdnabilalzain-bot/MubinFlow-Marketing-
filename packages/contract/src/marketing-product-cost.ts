// What the operator pays for a client, and what platforms spend.
import { z } from "zod";
import { IsoDate, Money, Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingJobNumber } from "./marketing-product-job";
import { MarketingPeriod } from "./marketing-fields";
import { marketingPeriodHas } from "./marketing-period";
import { MarketingCostKind, MarketingOrderId } from "./marketing-order-id";
import {
  MarketingAdPlatformId,
  MarketingClientId,
  MarketingRate,
  MarketingUsdMicros,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });
const cents = (n: number) => Math.round(n * 100);

/** The sources of a cost the operator pays for a client. */
export const MarketingCostSource = z.enum([
  "job", "run", "viewer", "platform-fee", "scheduler-fee", "other",
]);

/** The AED a dollar cost comes to at a rate, to the cent. */
function aedOf(micros: number, aedPerUsd: string): number {
  return cents((micros / 1e6) * Number(aedPerUsd));
}

/** The actual cost of one call or fee, for one client. Key: its id. */
export const MarketingCostEntry = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  jobNumber: MarketingJobNumber.optional(),
  /** The order this cost belongs to (LEDGER 4lt); none: unassigned. */
  order: MarketingOrderId.optional(),
  /** What the cost is for; none: other. */
  kind: MarketingCostKind.optional(),
  period: MarketingPeriod,
  piece: MarketingId.optional(),
  /** Where an agent's run belongs: its task, agent, document and
   * version, so a cost can be summed by role, document and stage. */
  task: MarketingId.optional(),
  agent: boundedText(1, 60, "id").optional(),
  artifact: boundedText(1, 60, "id").optional(),
  version: z.number().int().min(1).optional(),
  provider: boundedText(1, 60, "id"),
  source: z.strictObject({
    type: MarketingCostSource,
    id: MarketingId.optional(),
  }),
  cost: MarketingUsdMicros,
  rate: MarketingRate,
  costAed: Money,
  recordedAt: Timestamp,
}).superRefine((c, ctx) => {
  const needsId = ["job", "run", "viewer"].includes(c.source.type);
  if (needsId && !c.source.id) {
    fail(ctx, ["source", "id"], "a job, a run or a viewer call has an id");
  }
  const want = aedOf(c.cost, c.rate.aedPerUsd);
  if (Math.abs(cents(Number(c.costAed)) - want) > 1) {
    fail(ctx, ["costAed"], "the AED amount follows from the rate");
  }
});
export type MarketingCostEntry = z.infer<typeof MarketingCostEntry>;

/** What an advertising platform reports as spent on one day. */
const Reported = z.strictObject({
  value: z.string().regex(/^\d{1,12}(\.\d{1,6})?$/),
  currency: z.string().regex(/^[A-Z]{3}$/),
});

/** A platform's actual spend for one campaign and day, as Sync read
 * it. Key: client, platform, campaign and day. */
export const MarketingSpendEntry = z.strictObject({
  client: MarketingClientId,
  period: MarketingPeriod,
  platform: MarketingAdPlatformId,
  campaign: MarketingId,
  day: IsoDate,
  reported: Reported,
  aed: Money,
  rate: MarketingRate,
  readAt: Timestamp,
}).superRefine((s, ctx) => {
  const v = Number(s.reported.value);
  const cur = s.reported.currency;
  const want = cur === "AED" ? cents(v)
    : cur === "USD" ? cents(v * Number(s.rate.aedPerUsd)) : null;
  if (want !== null && Math.abs(cents(Number(s.aed)) - want) > 1) {
    fail(ctx, ["aed"], "the AED amount follows from the amount and rate");
  }
  if (!marketingPeriodHas(s.period, s.day)) {
    fail(ctx, ["day"], "the day falls in the period");
  }
});
export type MarketingSpendEntry = z.infer<typeof MarketingSpendEntry>;

