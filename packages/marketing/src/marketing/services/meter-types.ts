// What the meter answers with: its closed list of codes and the
// ports it is built over.
import type { MarketingOperatorSettings } from "@payroll/contract";
import type { MarketingAttemptCode } from "@payroll/engine/marketing";
import type {
  MarketingAnswer, MarketingPorts,
} from "../ports";

/** Why the meter refused. */
export type MarketingMeterCode =
  | MarketingAttemptCode
  | "bad-input" // a field is not in its shape
  | "card-number-refused" // free text could hold a card number
  | "conflict" // a replay says something other than what is stored
  | "internal-error" // something failed inside; nothing was kept
  | "not-owned" // the piece or job is not this client's
  | "bad-source" // the cost's source is missing or does not fit
  | "no-rate" // no exchange rate for the day
  | "bad-cost" // the amount cannot be turned into dirhams
  | "not-settleable" // the piece is not at its end
  | "no-clock" | "audit-failed" | "store-failed"
  | "bad-money" | "bad-multiplier" | "bad-rate" | "bad-estimate"
  | "bad-attempts" | "bad-factor" | "bad-amount" | "duplicate-step";

/** An answer of the meter. */
export type MarketingMeterAnswer<T extends object> =
  MarketingAnswer<T, MarketingMeterCode>;

/** The ports the meter reaches the outside through. */
export type MarketingMeterPorts = Pick<MarketingPorts,
  "store" | "rates" | "clock" | "audit" | "notify">;

// contract: missing. The operator's settings have no collection in the
// Store, so the host gives the meter a way to read them.
/** Reads the operator's settings. */
export type MarketingSettingsReader =
  () => Promise<MarketingOperatorSettings>;
