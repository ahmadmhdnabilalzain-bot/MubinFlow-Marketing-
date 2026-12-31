// Charges and invoices, top-ups, and what each provider's balance must
// hold.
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
 * we issue no refund and no credit (LEDGER 4no). Its amount equals its
 * top-up's or its order's. Key: its id. */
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
  const due = c.for.kind === "top-up" ? c.for.topUpAmount
    : c.for.serviceAmount;
  if (!marketingSameMoney(c.amount, due)) {
    fail(ctx, ["amount"],
      "a charge equals the top-up or the order it is for");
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
