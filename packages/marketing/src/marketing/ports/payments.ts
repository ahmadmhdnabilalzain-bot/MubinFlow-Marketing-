// Payments: save a card (the provider's reference only), charge,
// refund, read a charge and verify a signed event. Charging and
// refunding take the billing capability: only billing holds it.
import type { MarketingBillingCapability } from "./capability";
import type {
  MarketingPaymentEvent, MarketingProviderCharge,
} from "@payroll/contract";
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

/** What the provider reports about a charge: the contract's record. */
export type { MarketingProviderCharge } from "@payroll/contract";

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
  /** The charge made under an idempotency key, as the provider has it
   * now, or not-found: nothing was charged under it (it was declined,
   * is still in flight, or was never used). Never reports a state the
   * provider has not reached. */
  readByKey(client: string, idempotencyKey: string):
  R<{ charge: MarketingProviderCharge }>;
  /** Checks a provider event's signature and returns the event. */
  verifyEvent(payload: string, signature: string):
  R<{ event: MarketingPaymentEvent }>;
}
