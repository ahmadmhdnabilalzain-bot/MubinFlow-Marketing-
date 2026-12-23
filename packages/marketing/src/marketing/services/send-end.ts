// A released send that cannot go: it ends as failed, with why in plain
// words; the operator is told once, and so is the person who released
// it.
import type { MarketingAction } from "@payroll/contract";
import { marketingOk, type MarketingPorts } from "../ports";
import { marketingToldCut } from "./told-cut";

/** The reason is kept whole; only one that would not fit the record's
 * answer (16 KB) is shortened, and says so. */
const REASON_MAX = 8_000;

type Ports = Pick<MarketingPorts, "store" | "notify">;

export async function marketingSendEnd(p: Ports, a: MarketingAction,
  at: string, reason: string): Promise<boolean> {
  const t = await p.store.transaction(a.client, async (tx) => {
    const got = await tx.get(a.client, "action", a.id);
    if (!got.ok) return got;
    if (got.record.state !== "held") return marketingOk({ done: 0 });
    const w = await tx.replace(a.client, "action", { ...got.record,
      state: "failed", answerData: { at, outcome: "not-sent",
        reason: marketingToldCut(reason, REASON_MAX) } }, got.version);
    return w.ok ? marketingOk({ done: 1 }) : w;
  });
  if (!t.ok || (t as unknown as { done: number }).done !== 1) return false;
  await tell(p, a);
  return true;
}

async function tell(p: Ports, a: MarketingAction) {
  const note = (who: string) => ({ refersTo: [a.id, "send-not-sent"],
    idempotencyKey: `send-not-sent-${who}-${a.id}` });
  await p.notify.put(a.client, { to: { kind: "operator" },
    kind: "operator-advice", ...note("operator") });
  const by = a.allowedBy;
  if (by.by !== "person") return;
  const r = await p.store.get(a.client, "release", by.release);
  if (!r.ok || r.record.personKind !== "client") return;
  await p.notify.put(a.client, { to: { kind: "user",
    userId: r.record.by.userId, role: "client-owner" },
  kind: "failure-notice", ...note("releaser") });
}
