// Plan approval, the piece's money, cost entries, charges, top-ups
// and what each provider's balance must hold.
import { z } from "zod";
import { Id, IsoDate, Money, Timestamp, text } from "./primitives";
import { MarketingPeriod, MarketingRef } from "./marketing-fields";
import { MarketingStandingReleaseRecordId }
  from "./marketing-standing-release";
import { MarketingBudgets } from "./marketing-product-money";
import {
  MarketingClientId,
  MarketingContentKind,
  MarketingDecimal,
  MarketingPositiveMoney,
  MarketingRate,
  MarketingSigner,
  MarketingUsdMicros,
  sameMoney,
} from "./marketing-product-ids";

type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });

/** Once a period the client approves the plan; the card is charged. */
export const MarketingPlanApproval = z.strictObject({
  id: Id,
  client: MarketingClientId,
  period: MarketingPeriod,
  approvedBy: MarketingSigner,
  approvedAt: Timestamp,
  budgets: MarketingBudgets,
  multiplier: MarketingDecimal,
  documents: z.array(MarketingRef).min(1),
  standingReleases: z.array(MarketingStandingReleaseRecordId),
  charge: Id,
}).superRefine((p, ctx) => {
  if (!p.documents.some((d) => d.artifact === "budget-allocation")) {
    fail(ctx, ["documents"],
      "an approval names the budget allocation and its version");
  }
  if (p.approvedBy.role !== "client-owner") {
    fail(ctx, ["approvedBy", "role"], "the client owner approves a plan");
  }
});
export type MarketingPlanApproval = z.infer<typeof MarketingPlanApproval>;

/** A piece's estimate, its price and what it has really cost. */
export const MarketingPieceReservation = z.strictObject({
  piece: Id,
  client: MarketingClientId,
  period: MarketingPeriod,
  planApproval: Id,
  kind: MarketingContentKind,
  estimate: MarketingUsdMicros,
  reservedPrice: Money,
  actualCost: MarketingUsdMicros,
  operatorRelease: Id.optional(),
  reservedAt: Timestamp,
}).superRefine((p, ctx) => {
  if (p.actualCost > 2 * p.estimate && !p.operatorRelease) {
    fail(ctx, ["actualCost"],
      "a piece past twice its estimate needs the operator's release");
  }
});
export type MarketingPieceReservation =
  z.infer<typeof MarketingPieceReservation>;

/** The actual cost of one job or run, for one client. */
export const MarketingCostEntry = z.strictObject({
  id: Id,
  client: MarketingClientId,
  period: MarketingPeriod,
  provider: text(1, 60),
  source: z.strictObject({ type: z.enum(["job", "run"]), id: Id }),
  cost: MarketingUsdMicros,
  rate: MarketingRate,
  recordedAt: Timestamp,
});
export type MarketingCostEntry = z.infer<typeof MarketingCostEntry>;

const Tax = z.strictObject({
  number: text(1, 40),
  rate: MarketingDecimal,
});

/** An invoice; no tax line until the operator registers. */
export const MarketingInvoice = z.strictObject({
  number: text(1, 40),
  issuedOn: IsoDate,
  tax: Tax.optional(),
});
export type MarketingInvoice = z.infer<typeof MarketingInvoice>;

const ChargeFor = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("plan"),
    planApproval: Id,
    contentCreatingBudget: Money,
  }),
  z.strictObject({
    kind: z.literal("top-up"),
    topUp: Id,
    topUpAmount: Money,
  }),
]);

/** One card charge and its invoice. */
export const MarketingCharge = z.strictObject({
  id: Id,
  client: MarketingClientId,
  providerRef: text(1, 120),
  amount: Money,
  state: z.enum(["pending", "paid", "failed", "refunded"]),
  for: ChargeFor,
  invoice: MarketingInvoice.optional(),
  chargedAt: Timestamp,
}).superRefine((c, ctx) => {
  const due = c.for.kind === "plan"
    ? c.for.contentCreatingBudget : c.for.topUpAmount;
  if (!sameMoney(c.amount, due)) {
    fail(ctx, ["amount"],
      "a charge equals the content budget or the top-up it is for");
  }
});
export type MarketingCharge = z.infer<typeof MarketingCharge>;

/** More content or more changes in a period, charged the same way. */
export const MarketingTopUp = z.strictObject({
  id: Id,
  client: MarketingClientId,
  period: MarketingPeriod,
  amount: MarketingPositiveMoney,
  requestedBy: MarketingSigner,
  reason: text(1, 300),
  charge: Id.optional(),
  requestedAt: Timestamp,
});
export type MarketingTopUp = z.infer<typeof MarketingTopUp>;

const Funding = z.strictObject({
  provider: text(1, 60),
  estimated: MarketingUsdMicros,
  secondAttemptRoom: MarketingUsdMicros,
  mustHold: MarketingUsdMicros,
});

/** What each provider's balance must hold for the approved plans. */
export const MarketingProviderFunding = z.strictObject({
  period: MarketingPeriod,
  asOf: Timestamp,
  providers: z.array(Funding).min(1),
}).superRefine((f, ctx) => {
  f.providers.forEach((p, i) => {
    if (p.mustHold < p.estimated) {
      fail(ctx, ["providers", i, "mustHold"],
        "a balance holds at least the estimated cost");
    }
  });
});
export type MarketingProviderFunding =
  z.infer<typeof MarketingProviderFunding>;
