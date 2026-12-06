// Who is told when an action does not go out, and the audit entry of
// every move. An inbox item holds ids and a code, never words that
// came from outside.
import type { MarketingAction } from "@payroll/contract";
import type { MarketingPorts, MarketingRecipient } from "../ports";

/** The ports the worker is built over, and nothing else. */
export type MarketingWorkerDeps = Pick<MarketingPorts,
  "store" | "clock" | "audit" | "notify" | "connector">;

type Person = "client" | "operator";
type Kind = "to-release" | "failure-notice" | "to-read" | "operator-advice";

const CLIENT_AND_OPERATOR = ["connection-not-linked", "token-lapsed",
  "not-linked", "retries-exhausted", "platform-error", "revoked"];
const CLIENT_ONLY = ["above-budget", "record-limit", "level-zero",
  "replies-not-agents", "awaiting-holder", "total-not-enforced",
  "expired"];

/** Whom to tell of a code, and with what kind of item. */
export function marketingWorkerWhom(
  code: string, persons?: readonly Person[],
): { persons: Person[]; kind: Kind } {
  if (persons && persons.length > 0) {
    return { persons: [...persons], kind: "to-release" };
  }
  if (CLIENT_AND_OPERATOR.includes(code)) {
    return { persons: ["client", "operator"], kind: "failure-notice" };
  }
  if (CLIENT_ONLY.includes(code)) {
    const kind = ["awaiting-holder", "level-zero", "expired"].includes(code)
      ? "to-read" : "failure-notice";
    return { persons: ["client"], kind };
  }
  return { persons: ["operator"], kind: "operator-advice" };
}

/** Puts an item in each named person's inbox; the owner is the
 * client's signed-in owner. Failing to tell is not a failure to act. */
export async function marketingWorkerTell(
  deps: MarketingWorkerDeps, client: string, owner: string,
  a: Pick<MarketingAction, "id">, code: string,
  whom: ReturnType<typeof marketingWorkerWhom>,
): Promise<void> {
  for (const p of whom.persons) {
    const to: MarketingRecipient = p === "operator"
      ? { kind: "operator" }
      : { kind: "user", userId: owner, role: "client-owner" };
    const kind = p === "operator" && whom.kind !== "to-release"
      ? "operator-advice" : whom.kind;
    await deps.notify.put(client, { to, kind, refersTo: [a.id, code] });
  }
}

/** The key of the entry a turn owes: the action, how the turn ended
 * and when, so the same turn can never be written twice. */
export function marketingWorkerAuditKey(
  a: Pick<MarketingAction, "id">, outcome: string, at: string,
): string {
  return `act-${a.id}-${outcome}-${Date.parse(at)}`;
}

/** Writes one audit entry for a turn of an action, keyed by the turn. */
export async function marketingWorkerAudit(
  deps: MarketingWorkerDeps, client: string, a: MarketingAction, at: string,
  outcome: string,
): Promise<boolean> {
  const entry = { who: { kind: "agent" as const, agent: a.agent }, at,
    kind: "action" as const, refersTo: [a.id],
    idempotencyKey: marketingWorkerAuditKey(a, outcome, at) };
  const first = await deps.audit.append(client, entry);
  return first.ok || (await deps.audit.append(client, entry)).ok;
}
