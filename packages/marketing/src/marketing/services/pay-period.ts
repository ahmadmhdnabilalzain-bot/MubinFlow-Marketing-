// Whether a client's period is paid (LEDGER 4ez, step 11; 4nr: there
// is no month): a paid order's. The orchestrator and
// the queue ask this before anything that spends; the client's preview
// page asks it too.
import {
  maySpend, type PeriodPayment, type SpendVerdict,
} from "@payroll/engine/marketing";
import { marketingPaidOrder } from "./paid-order";
import { marketingFreeTalkTurn } from "./talk-before-payment";
import { marketingOrderPlanKey } from "@payroll/contract";
import type { MarketingStore } from "../ports";

/** The state of one client's period (its key): paid by a paid order of
 * it, and by nothing else. An unreadable store is unpaid, with why. */
export async function marketingPeriodPayment(store: MarketingStore,
  client: string, period: string): Promise<PeriodPayment> {
  const order = await marketingPaidOrder(store, client, { period });
  return order ? { period, paid: true } : { period, paid: false,
    note: order === null ? "orders unreadable" : "no paid order" };
}

/** May an agent step on this document run? The one rule over the whole
 * step walk: nothing runs for a period that is not paid but the turns of
 * the first chat's talk and the brief the client confirms (LEDGER 5dw):
 * both come before the link, so nothing waits for them after it. */
export async function marketingStepGate(store: MarketingStore,
  gate: (client: string, period: string) => Promise<SpendVerdict>,
  s: { client: string; period: string; artifact: string;
    task?: string }):
  Promise<SpendVerdict> {
  if (s.artifact === "client-brief") return { ok: true };
  if ((await gate(s.client, s.period)).ok) return { ok: true };
  if (s.task && await marketingFreeTalkTurn(store, s.client, s.task)) {
    return { ok: true };
  }
  return gate(s.client, s.period);
}

/** The gate a walk or a queue worker holds: asks, then decides. */
export function marketingSpendGate(store: MarketingStore):
  (client: string, period: string) => Promise<SpendVerdict> {
  return async (client, period) => maySpend(
    await marketingPeriodPayment(store, client, period), true);
}

/** A task held for payment goes back to the queue once the period is
 * paid, so the walk after the payment runs it with no one to ask. A
 * task blocked for anything else is left alone. True when it resumed. */
export async function marketingResumePaid(store: MarketingStore,
  client: string, task: string, period: string,
  gate: (client: string, period: string) => Promise<SpendVerdict>):
  Promise<boolean> {
  const t = await store.get(client, "task", task);
  if (!t.ok || t.record.state !== "blocked"
    || t.record.blockedReason !== "payment") return false;
  if (!(await gate(client, period)).ok) return false;
  const { blockedReason: _r, blockedAt: _a, blockedNote: _n, ...rest } =
    t.record;
  const w = await store.replace(client, "task",
    { ...rest, state: "queued" }, t.version);
  return w.ok;
}
