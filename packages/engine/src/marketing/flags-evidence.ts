// Evidence: a few words of a fixed list and at most one id, never free
// text; and the small helpers every rule answers with.
import {
  MARKETING_ACTION_CLASSES, MARKETING_NEVER, MarketingActionPayloadType,
} from "@payroll/contract";
import type { MarketingNeverId } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import {
  MARKETING_FLAG_CODES, MARKETING_FLAG_QUESTIONS,
} from "./flags-routes";
import type { MarketingFlagCode, MarketingRaise } from "./flags-routes";

const UUID = new RegExp("^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-"
  + "[89ab][0-9a-f]{3}-[0-9a-f]{12}$");
/** A class id as one evidence word: the first 40 characters. */
export const marketingFlagWord = (id: string) =>
  typeof id === "string" ? id.slice(0, 40) : "";
const VERDICTS = ["yes", "no", "unclear"];
const WORDS = new Set<string>([
  "spend-facts-unreadable", "over-period-budget", "over-per-action",
  "over-budget-cap", "usage-unreadable", "usage-row-missing",
  "regulated-client", "regulated-flag-unreadable", "no-consent-on-record",
  "consent-unreadable", "first-use", "use-unreadable",
  "no-list-is-used",
  "destination-unreadable", "new-destination", "consent-restored",
  "consent-added", "changed", "unreadable", "facts-not-valid",
  "audience-unreadable", "data-deletion-event", "not-classified",
  "text-not-classified", "event-changed", "classifier-unavailable",
  "classification-unreadable", "strategy-role", "project-manager-role",
  "signer-is-agent", "signer-missing", "charge-payload",
  "account-limit-payload", "raise-total-payload",
  "sender-authentication", "site-prices-legal",
  "billing-cap", "safeguard", "release-widening", "contract-price",
  "answer-unusable", "payload-not-allowed",
  ...MarketingActionPayloadType.options,
  ...MARKETING_ACTION_CLASSES.map((c) => marketingFlagWord(c.id)),
  ...MARKETING_NEVER.map((n) => n.id),
  ...MARKETING_FLAG_QUESTIONS.flatMap((q) =>
    VERDICTS.map((v) => `${q}-${v}`)),
]);

/** Whether evidence is a few words of the fixed list, and at most one
 * id. It is never free text: the stored form cannot carry any. */
export function marketingFlagEvidenceOk(evidence: unknown): boolean {
  if (typeof evidence !== "string" || evidence.length > 400) return false;
  const t = evidence.split(" ");
  return t.length >= 1 && t.length <= 12
    && t.filter((w) => UUID.test(w)).length <= 1
    && t.every((w) => WORDS.has(w) || UUID.test(w));
}

/** A rule's refusal when its facts are not valid. */
export const marketingFlagBad = () => marketingRefuse("invalid-request",
  "The facts are not valid.");

/** The raises of a rule, or a refusal. */
export type MarketingRaised =
  | { ok: true; raises: MarketingRaise[] }
  | MarketingRefusal<MarketingFlagCode>;

/** The raises of a rule, once every one's evidence is of fixed words. */
export const marketingFlagRaised = (raises: MarketingRaise[]):
  MarketingRaised => {
  const ok = Array.isArray(raises) && raises.every((r) =>
    marketingFlagEvidenceOk(r?.evidence));
  return ok ? { ok: true, raises } : marketingFlagBad();
};
/** A rule's answer when it raises nothing. */
export const marketingFlagNone = (): MarketingRaised =>
  ({ ok: true, raises: [] });
/** A rule's answer when it raises one item. */
export const marketingFlagOne = (id: MarketingNeverId, evidence: string) =>
  marketingFlagRaised([{ id, evidence }]);
