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
<<<<<<< HEAD
import { marketingFreeBeforePayment } from "./pre-payment";
import { marketingTalkTask } from "./talks-unclosed";
import { marketingOwnClient } from "./own-order";
import { marketingKeyedId } from "./common";
||||||| merged common ancestors
import { marketingFreeBeforePayment } from "./pre-payment";
import { marketingKeyedId } from "./common";
=======
>>>>>>> origin/claude/w-fourth-join

/** The state of one client's period (its key): paid by a paid order of
 * it, and by nothing else. An unreadable store is unpaid, with why. */
export async function marketingPeriodPayment(store: MarketingStore,
  client: string, period: string): Promise<PeriodPayment> {
  const order = await marketingPaidOrder(store, client, { period });
  return order ? { period, paid: true } : { period, paid: false,
    note: order === null ? "orders unreadable" : "no paid order" };
}

/** A talk of our own order's client, or the maker it hands back to: no
 * payment is waited for. Its release gates stand as for any other. */
export async function marketingOwnTalk(store: MarketingStore,
  client: string, task: string): Promise<boolean> {
  if (!marketingOwnClient(client)) return false;
  const t = await store.get(client, "task", task);
  if (!t.ok) return false;
  if (marketingTalkTask(t.record)) return true;
  const told = await store.list(client, "consult",
    (c) => c.askerTask === task && c.state !== "open");
  return told.ok && told.records.length > 0;
}

/** A talk pays as the work it is about: its asker's task's period; so does
 * the maker it hands back to. Else, and where unread, `period`. */
export async function marketingSubjectPeriod(store: MarketingStore,
  client: string, task: string, period: string): Promise<string> {
  const t = await store.get(client, "task", task);
  if (!t.ok) return period;
  if (!marketingTalkTask(t.record)) {
    // walked on a day nothing plans, a maker its answered talk takes up
    // again pays as its own work
    if (!period.endsWith("-1d") || !t.record.period) return period;
    const told = await store.list(client, "consult",
      (c) => c.askerTask === task && c.state !== "open");
    return told.ok && told.records.length > 0 ? t.record.period : period;
  }
  if (!t.record.key) return period;
  const c = await store.get(client, "consult", t.record.key);
  if (!c.ok) return period;
  const work = await store.get(client, "task", c.record.askerTask);
  return work.ok && work.record.period ? work.record.period : period;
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
<<<<<<< HEAD
  const period = s.task ? await marketingSubjectPeriod(store, s.client,
    s.task, s.period) : s.period;
  if ((await gate(s.client, period)).ok) return { ok: true };
  if (s.task && await marketingOwnTalk(store, s.client, s.task)) {
    return { ok: true };
  }
||||||| merged common ancestors
  if ((await gate(s.client, s.period)).ok) return { ok: true };
=======
  if (s.artifact === "client-brief") return { ok: true };
  if ((await gate(s.client, s.period)).ok) return { ok: true };
>>>>>>> origin/claude/w-fourth-join
  if (s.task && await marketingFreeTalkTurn(store, s.client, s.task)) {
    return { ok: true };
  }
<<<<<<< HEAD
  if (await marketingFreeBeforePayment(store, s)) return { ok: true };
  return gate(s.client, period);
||||||| merged common ancestors
  if (await marketingFreeBeforePayment(store, s)) return { ok: true };
  return gate(s.client, s.period);
=======
  return gate(s.client, s.period);
>>>>>>> origin/claude/w-fourth-join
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
