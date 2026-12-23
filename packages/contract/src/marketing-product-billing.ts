// Plan approval, charges and invoices, top-ups, and what each
// provider's balance must hold.
import { z } from "zod";
import { IsoDate, Money, Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingPeriod, MarketingRef } from "./marketing-fields";
import { MarketingStandingReleaseRecordId }
  from "./marketing-standing-release";
import { marketingLooksLikeCardNumber } from "./marketing-product-payments";
import { MarketingBudgets } from "./marketing-product-money";
import {
  MarketingClientId,
  MarketingPositiveMoney,
  MarketingRatePercent,
  MarketingSigner,
  MarketingUsdMicros,
  marketingSameMoney,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

type Ctx = z.RefinementCtx;
const fail = (ctx: Ctx, path: (string | number)[], message: string) =>
  ctx.addIssue({ code: "custom", path, message });
const cents = (n: number) => Math.round(n * 100);

/** Once a period the client approves the plan; the card is charged.
 * A client on a boosting budget alone has a zero content creating
 * budget: its approval consents to the documents and the standing
 * releases and charges nothing, so `charge` is absent. With a content
 * budget above zero the charge is present. Key: its id. */
export const MarketingPlanApproval = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  period: MarketingPeriod,
  approvedBy: MarketingSigner,
  approvedAt: Timestamp,
  budgets: MarketingBudgets,
  documents: z.array(MarketingRef).min(1),
  standingReleases: z.array(MarketingStandingReleaseRecordId),
  charge: MarketingId.optional(),
  /** The posts the month's package holds (9, 17 or 30): the full
   * reworks of the month count this, not the posts due. */
  packageSize: z.number().int().min(1).optional(),
}).superRefine((p, ctx) => {
  if (!p.documents.some((d) => d.artifact === "budget-allocation")) {
    fail(ctx, ["documents"],
      "an approval names the budget allocation and its version");
  }
  const content = Number(p.budgets.contentCreating);
  if (content > 0 && !p.charge) {
    fail(ctx, ["charge"],
      "a content creating budget above zero is charged");
  }
  if (content === 0 && p.charge) {
    fail(ctx, ["charge"], "a plan with no content budget charges nothing");
  }
  if (p.approvedBy.role !== "client-owner") {
    fail(ctx, ["approvedBy", "role"], "the client owner approves a plan");
  }
});
export type MarketingPlanApproval = z.infer<typeof MarketingPlanApproval>;

const Tax = z.strictObject({
  number: text(1, 40),
  rate: MarketingRatePercent,
  amount: Money,
});

/** An invoice: net, tax and gross agree; no tax line until the
 * operator registers. */
export const MarketingInvoice = z.strictObject({
  number: text(1, 40),
  issuedOn: IsoDate,
  net: Money,
  tax: Tax.optional(),
  gross: Money,
}).superRefine((i, ctx) => {
  const tax = i.tax ? cents(Number(i.tax.amount)) : 0;
  if (cents(Number(i.net)) + tax !== cents(Number(i.gross))) {
    fail(ctx, ["gross"], "net plus tax is the gross");
  }
  if (i.tax) {
    const want = cents(Number(i.net) * Number(i.tax.rate) / 100);
    if (Math.abs(tax - want) > 1) {
      fail(ctx, ["tax", "amount"], "the tax follows from the rate");
    }
  }
});
export type MarketingInvoice = z.infer<typeof MarketingInvoice>;

const ChargeFor = z.discriminatedUnion("kind", [
  z.strictObject({
    kind: z.literal("plan"),
    planApproval: MarketingId,
    contentCreatingBudget: Money,
    /** The approval as the client gave it, kept with the claim so
     * that whoever settles the charge puts the plan in force. */
    approval: z.strictObject({
      period: MarketingPeriod,
      approvedBy: MarketingSigner,
      approvedAt: Timestamp,
      budgets: MarketingBudgets,
      documents: z.array(MarketingRef).min(1),
      standingReleases: z.array(MarketingStandingReleaseRecordId),
    }).optional(),
  }),
  z.strictObject({
    kind: z.literal("top-up"),
    topUp: MarketingId,
    topUpAmount: Money,
  }),
  z.strictObject({
    kind: z.literal("service"),
    order: MarketingId,
    serviceAmount: Money,
    /** Set when the charge is a new order of that order. */
    change: MarketingId.optional(),
  }),
]);

/** One card charge and its invoice. Nothing here gives money back:
 * we issue no refund and no credit (LEDGER 4no). Its amount equals the
 * content creating budget of its plan approval (or its top-up's
 * amount): the snapshot is held here and the engine checks it against
 * the approval across records. Key: its id. */
export const MarketingCharge = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  providerRef: boundedText(1, 120, "id"),
  amount: MarketingPositiveMoney,
  state: z.enum(["pending", "succeeded", "failed"]),
  for: ChargeFor,
  invoice: MarketingInvoice.optional(),
  chargedAt: Timestamp,
}).superRefine((c, ctx) => {
  const due = c.for.kind === "plan" ? c.for.contentCreatingBudget
    : c.for.kind === "top-up" ? c.for.topUpAmount : c.for.serviceAmount;
  if (!marketingSameMoney(c.amount, due)) {
    fail(ctx, ["amount"],
      "a charge equals the content budget or the top-up it is for");
  }
  const billed = c.state === "succeeded";
  if (c.invoice && !billed) {
    fail(ctx, ["invoice"], "an invoice is for a charge that succeeded");
  }
  if (c.invoice && !marketingSameMoney(c.invoice.gross, c.amount)) {
    fail(ctx, ["invoice", "gross"], "the invoice is for the charge");
  }
});
export type MarketingCharge = z.infer<typeof MarketingCharge>;

/** More content or more changes in a period, requested by the client
 * owner and charged the same way. Key: its id. */
export const MarketingTopUp = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  period: MarketingPeriod,
  amount: MarketingPositiveMoney,
  requestedBy: MarketingSigner,
  reason: text(1, 300).refine((v) => !marketingLooksLikeCardNumber(v),
    { message: "no card number in a reason" }),
  charge: MarketingId.optional(),
  requestedAt: Timestamp,
}).refine((t) => t.requestedBy.role === "client-owner",
  { message: "the client owner requests", path: ["requestedBy", "role"] });
export type MarketingTopUp = z.infer<typeof MarketingTopUp>;

const Funding = z.strictObject({
  provider: boundedText(1, 60, "id"),
  estimated: MarketingUsdMicros,
  secondAttemptRoom: MarketingUsdMicros,
  mustHold: MarketingUsdMicros,
});

/** What each provider's balance must hold: advice, never an order to
 * buy. Key: the period. */
export const MarketingProviderFunding = z.strictObject({
  label: z.literal("advice"),
  period: MarketingPeriod,
  asOf: Timestamp,
  providers: z.array(Funding).min(1),
}).superRefine((f, ctx) => {
  const seen = new Set<string>();
  f.providers.forEach((p, i) => {
    if (p.mustHold < p.estimated + p.secondAttemptRoom) {
      fail(ctx, ["providers", i, "mustHold"],
        "a balance holds the estimate and the room for a second attempt");
    }
    if (seen.has(p.provider)) {
      fail(ctx, ["providers", i, "provider"], "a provider appears once");
    }
    seen.add(p.provider);
  });
});
export type MarketingProviderFunding =
  z.infer<typeof MarketingProviderFunding>;
