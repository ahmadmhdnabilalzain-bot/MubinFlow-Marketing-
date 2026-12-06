// What the payment provider tells the module. Never card data of any
// kind: a card is held by the provider, and only its reference here.
import { z } from "zod";
import { Money, Timestamp, text } from "./primitives";
import { MarketingClientId } from "./marketing-product-ids";

/** A reference that cannot be a card number: no run of 13 to 19 digits,
 * with or without spaces and dashes. */
const REF = text(1, 120).refine(
  (v) => !/(?:\d[ -]?){13,19}/.test(v),
  { message: "a provider reference, never a card number" });

/** What the provider reports about one charge. Key: the provider
 * reference. */
export const MarketingProviderCharge = z.strictObject({
  providerRef: REF,
  client: MarketingClientId,
  amount: Money,
  state: z.enum(["pending", "succeeded", "failed", "refunded"]),
  refundedAmount: Money,
  idempotencyKey: text(8, 120),
  at: Timestamp,
}).refine((c) => Number(c.refundedAmount) <= Number(c.amount),
{ message: "a refund is not above the charge", path: ["refundedAmount"] });
export type MarketingProviderCharge =
  z.infer<typeof MarketingProviderCharge>;

/** The kinds of event the provider signs and sends. */
export const MarketingPaymentEventKind = z.enum([
  "charge.succeeded", "charge.failed", "charge.refunded",
  "dispute.opened", "dispute.closed",
]);

/** A provider's event, once its signature is verified. Key: the
 * event's own id, which is also what de-duplicates it. */
export const MarketingPaymentEvent = z.strictObject({
  id: text(1, 120),
  kind: MarketingPaymentEventKind,
  providerRef: REF,
  at: Timestamp,
  verified: z.literal(true),
});
export type MarketingPaymentEvent = z.infer<typeof MarketingPaymentEvent>;

/** Whether free text holds a run of 11 or more digits, with or without
 * spaces and dashes: it could be a card number, so it is never kept. */
export function marketingHoldsCardNumber(text: string): boolean {
  return /(?:\d[ -]?){11,}/.test(text);
}

/** What was done for one provider event, kept so that it acts once.
 * Key: the event's own id. */
export const MarketingProcessedEvent = z.strictObject({
  id: text(1, 120),
  client: MarketingClientId,
  providerRef: REF,
  kind: MarketingPaymentEventKind,
  effect: z.enum(["none", "succeeded", "failed", "noticed", "mismatch"]),
  processedAt: Timestamp,
});
export type MarketingProcessedEvent =
  z.infer<typeof MarketingProcessedEvent>;
