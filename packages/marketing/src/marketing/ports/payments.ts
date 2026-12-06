// Payments: save a card (the provider's reference only), charge,
// refund, read a charge and verify a signed event. Charging and
// refunding take the billing capability: only billing holds it.
import type { MarketingBillingCapability } from "./capability";
import type { MarketingAnswer } from "./common";

/** Why Payments refused. */
export type MarketingPaymentsCode =
  | "invalid-input" // a field is not in its shape
  | "card-number-refused" // the input could be a card number
  | "not-permitted" // no billing capability
  | "declined" // the provider said no
  | "timeout" // no answer in time; a retry with the key is safe
  | "not-found" // no such charge or card
  | "client-mismatch" // the charge belongs to another client
  | "bad-signature"; // the event is not signed by the provider

// contract: missing
/** What the provider reports about a charge. */
export type MarketingProviderCharge = {
  providerRef: string;
  client: string;
  amount: string;
  state: "pending" | "succeeded" | "failed" | "refunded";
  refundedAmount: string;
  at: string;
};

// contract: missing
/** A provider's signed event, once verified. */
export type MarketingPaymentEvent = {
  id: string;
  type: string;
  providerRef?: string;
};

type R<T extends object> =
  Promise<MarketingAnswer<T, MarketingPaymentsCode>>;

/** The payment provider. */
export interface MarketingPayments {
  /** Keeps the provider's reference for a card; never a number. */
  saveCard(client: string, input: { providerRef: string }):
  R<{ cardRef: string }>;
  /** Charges a saved card once for an idempotency key. */
  charge(cap: MarketingBillingCapability, client: string, input: {
    idempotencyKey: string; cardRef: string; amount: string;
  }): R<{ charge: MarketingProviderCharge }>;
  /** Gives money back, once for an idempotency key. */
  refund(cap: MarketingBillingCapability, client: string, input: {
    idempotencyKey: string; providerRef: string; amount: string;
  }): R<{ charge: MarketingProviderCharge }>;
  /** Reads a charge. */
  readCharge(client: string, providerRef: string):
  R<{ charge: MarketingProviderCharge }>;
  /** Checks a provider event's signature and returns the event. */
  verifyEvent(payload: string, signature: string):
  R<{ event: MarketingPaymentEvent }>;
}
