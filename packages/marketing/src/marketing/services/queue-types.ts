// What the queue, the plan approval and the switches share: their
// ports, their answers with a closed list of codes, and the people.
import type { MarketingSigner } from "@payroll/contract";
import {
  marketingRefuse, type MarketingAnswer, type MarketingIdentityCode,
  type MarketingPorts, type MarketingRefusal,
} from "../ports";

/** Why one of the people services refused. */
export const MARKETING_ACT_CODES = [
  "bad-input", "card-number-refused", "not-signed-in", "not-this-client",
  "wrong-role", "agent-not-signer", "no-clock", "not-found",
  "action-closed", "not-asked", "wrong-person", "hash-changed",
  "withdrawn", "not-withdrawable", "batch-too-big", "batch-changed",
  "facts-missing", "rule-refused", "document-not-ready",
  "newer-version", "not-on-screen", "documents-missing",
  "not-in-force", "no-switch", "plan-only", "expired", "pause-held-by-operator",
  "nothing-to-end", "store-failed", "audit-failed",
  "internal-error",
] as const;
/** A reason one of the people services refused. */
export type MarketingActCode = (typeof MARKETING_ACT_CODES)[number];

/** An answer of the queue, the plan approval or the switches. */
export type MarketingActAnswer<T extends object> =
  MarketingAnswer<T, MarketingActCode | MarketingIdentityCode>;

/** The ports these services are built over. */
export type MarketingActPorts = Pick<MarketingPorts,
  "store" | "identity" | "audit" | "notify" | "clock"
  | "visualEvidence">;

/** A refusal of these services. */
export const marketingActRefuse = (
  code: MarketingActCode, message: string,
): MarketingRefusal<MarketingActCode> => marketingRefuse(code, message);

/** The kind of person a signed-in role is: the client owner is the
 * client, the operator is the operator, a member is neither. */
export function marketingPersonKind(signer: MarketingSigner):
  "client" | "operator" | null {
  if (signer.role === "client-owner") return "client";
  return signer.role === "operator" ? "operator" : null;
}
