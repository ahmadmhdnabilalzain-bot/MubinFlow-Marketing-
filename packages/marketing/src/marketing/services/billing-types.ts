// What billing answers with, the ports it is built over, and the
// helpers every billing path shares.
import type {
  MarketingCharge, MarketingOperatorSettings,
} from "@payroll/contract";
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
  | "no-rate" | "bad-amount" | "no-price" | "no-clock"
  | "declined" | "timeout" | "payment-failed"
  | "charge-pending" // the provider has not said yes: not in force
  | "amount-mismatch" // the provider's amount is not the one asked
  | "not-found"
  | "no-hold" // this provider cannot hold a payment (4nq)
  | "too-long" // the deadline is not sooner than the hold ends
  | "not-open" // the request is not open to a creator
  | "already-taken" // another creator took it first
  | "creator-banned" // the creator is banned (4gb)
  | "no-paid-record" // no sealed record of what the client paid for
  | "paid-record-changed" // the order no longer matches what was paid
  | "bad-signature" | "bad-event" | "unknown-charge"
  | "no-estimate" | "estimate-changed" | "order-not-open"
  | "inquiry-thin" // the inquiry cannot be counted yet: questions first
  | "terms-not-accepted" | "terms-changed" | "no-terms"
  | "no-change" // no new order of that id on the order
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
  /** True only for dry runs and test orders: they may use a held
   * price. Unset on a live host, where it is "price not set yet". */
  dryOrders?: boolean | undefined;
  /** The service terms now in force: their version and wording hash. */
  serviceTerms?: (() => { version: string; wordingHash: string })
    | undefined;
};

/** What a charge is for: its plan approval, top-up, new order or
 * service order. */
export const marketingApprovalOf = (c: MarketingCharge): string =>
  c.for.kind === "plan" ? c.for.planApproval
    : c.for.kind === "top-up" ? c.for.topUp
      : c.for.change ?? c.for.order;

/** A refusal of billing. */
export const marketingBillingRefuse = (
  code: MarketingBillingCode, message: string,
): MarketingRefusal<MarketingBillingCode> =>
  marketingRefuse(code, message);
