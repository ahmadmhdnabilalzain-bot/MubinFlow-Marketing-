// What billing answers with, the ports it is built over, and the
// helpers every billing path shares.
import type { MarketingOperatorSettings } from "@payroll/contract";
import type {
  MarketingAnswer, MarketingBillingCapability, MarketingIdentityCode,
  MarketingPorts, MarketingRefusal,
} from "../ports";
import { marketingRefuse } from "../ports";

/** Why billing refused. */
export type MarketingBillingCode =
  | MarketingIdentityCode // not signed in, not this client, wrong role
  | "bad-input" // a field is not in its shape
  | "card-number-refused" // free text could hold a card number
  | "no-budget" // the period has no content creating budget to charge
  | "period-already-charged" // one plan charge for a client and period
  | "no-rate" | "bad-amount" | "no-clock"
  | "declined" | "timeout" | "payment-failed"
  | "charge-pending" // the provider has not said yes: not in force
  | "amount-mismatch" // the provider's amount is not the one asked
  | "not-found" | "not-refundable" | "above-charge"
  | "half-recorded" // a refund the provider made is not yet recorded
  | "bad-signature" | "bad-event" | "unknown-charge"
  | "no-owner" | "audit-failed" | "store-failed" | "internal-error";

/** An answer of billing. */
export type MarketingBillingAnswer<T extends object> =
  MarketingAnswer<T, MarketingBillingCode>;

/** The ports billing reaches the outside through. */
export type MarketingBillingPorts = Pick<MarketingPorts,
  "store" | "identity" | "audit" | "notify" | "clock" | "rates"
  | "payments" | "finance">;

/** Everything a billing path needs. */
export type MarketingBillingEnv = {
  ports: MarketingBillingPorts;
  cap: MarketingBillingCapability;
  settings: () => Promise<MarketingOperatorSettings>;
  /** The age at which a claim the provider knows nothing of is given
   * up; five minutes unless set. */
  claimMinutes?: number | undefined;
};

/** A refusal of billing. */
export const marketingBillingRefuse = (
  code: MarketingBillingCode, message: string,
): MarketingRefusal<MarketingBillingCode> =>
  marketingRefuse(code, message);
