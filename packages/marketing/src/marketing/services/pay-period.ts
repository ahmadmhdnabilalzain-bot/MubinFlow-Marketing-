// Whether a client's period is paid (LEDGER 4ez, step 11; 4nr: there
// is no month): the plan for
// the period is approved and its charge has succeeded, or there was
// nothing to charge. The orchestrator and the queue ask this before
// anything that spends; the client's preview page asks it too.
import {
  marketingPlanInForce, maySpend, type PeriodPayment, type SpendVerdict,
} from "@payroll/engine/marketing";
import {
  MarketingCharge, MarketingPlanApproval, marketingPeriodKey,
  type MarketingPlanPeriod,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingKeyedId } from "./common";

/** The state of one client's period (its key), read from the store. A
 * period with no approved plan is unpaid; an unreadable fact is unpaid,
 * with why. */
export async function marketingPeriodPayment(store: MarketingStore,
  client: string, period: string): Promise<PeriodPayment> {
  const l = await store.list(client, "plan-approval",
    (a) => a.period === period);
  if (!l.ok) return { period, paid: false, note: "plans unreadable" };
  const a = l.records.map((r) => r.record)
    .sort((x, y) => y.approvedAt.localeCompare(x.approvedAt))[0];
  // an order the client has paid for this period is paid work, whether
  // or not its service writes a plan approval
  if (await paidOrder(store, client, period)) return { period, paid: true };
  if (a === undefined) return { period, paid: false,
    note: "no approved plan" };
  if (a.charge === undefined) return { period, paid: marketingPlanInForce(
    { approved: true, nothingToCharge: true }) };
  const c = await store.get(client, "charge", a.charge);
  if (!c.ok) return { period, paid: false, note: "charge unreadable" };
  const paid = marketingPlanInForce({ approved: true, nothingToCharge:
    false, chargeState: c.record.state });
  return paid ? { period, paid } : { period, paid,
    note: `charge ${c.record.state}` };
}

/** A paid order, of any service but the study, whose period this is. */
async function paidOrder(store: MarketingStore, client: string,
  period: string): Promise<boolean> {
  const l = await store.list(client, "signup-order", (o) =>
    o.state === "paid" && o.tier !== "study" && marketingPeriodKey(
      o.period as MarketingPlanPeriod) === period);
  return l.ok && l.records.length > 0;
}

/** What the study makes: the reading of the business and what we
 * recommend, all before any plan is bought. */
const STUDY_DOCS = new RegExp("^(client-brief|research-dossier|"
  + "competitor-watch|assessment-[a-z]+|win-plan|cost-model|proposal|"
  + "proposal-draft|agency-recommendation)$");

/** The study is its own purchase: free with
 * no fee set, and otherwise open once its order is paid. An unreadable
 * fact is not free. */
async function studyOpen(store: MarketingStore, client: string):
  Promise<boolean> {
  const l = await store.list(client, "signup-order",
    (o) => o.tier === "study");
  return l.ok && (l.records.length === 0
    || l.records.some((r) => r.record.state === "paid"));
}

/** May an agent step on this document run? The one rule over the whole
 * step walk: nothing runs for a period that is not paid, and the study
 * that is paid for (or given free) is not stopped. */
export async function marketingStepGate(store: MarketingStore,
  gate: (client: string, period: string) => Promise<SpendVerdict>,
  s: { client: string; period: string; artifact: string }):
  Promise<SpendVerdict> {
  if (STUDY_DOCS.test(s.artifact)
    && await studyOpen(store, s.client)) return { ok: true };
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

/** A verified payment of a social package order (LEDGER 4ez, 4vf): what
 * the client chose and paid is the plan they approved. Written once for
 * the payment event, never for an order that is not paid, with the
 * charge the event settled and the order's owner as the signer. The
 * run budget's gate reads it. */
export async function marketingRecordPlanPayment(store: MarketingStore,
  p: { client: string; order: string; event: { id: string;
    amountFils: number }; at: string }):
  Promise<{ ok: true; id: string } | { ok: false; why: string }> {
  const o = await store.get(p.client, "signup-order", p.order);
  if (!o.ok) return { ok: false, why: "no such order" };
  const pays = await store.list(p.client, "signup-payment",
    (x) => x.order === p.order && x.kind === "paid" && x.id === p.event.id);
  if (!pays.ok || pays.records.length === 0 || o.record.state !== "paid") {
    return { ok: false, why: "the order is not paid by a verified event" };
  }
  const t = await store.list(p.client, "terms");
  const by = t.ok ? t.records[0]?.record.by : undefined;
  if (!by) return { ok: false, why: "the client has no owner on record" };
  const id = marketingKeyedId("social-plan", p.client, p.order, p.event.id);
  const had = await store.get(p.client, "plan-approval", id);
  if (had.ok) return { ok: true, id };
  const aed = `${Math.floor(p.event.amountFils / 100)}.${String(
    p.event.amountFils % 100).padStart(2, "0")}`;
  const charge = MarketingCharge.safeParse({ id, client: p.client,
    providerRef: p.event.id, amount: aed, state: "succeeded",
    for: { kind: "plan", planApproval: id, contentCreatingBudget: aed },
    chargedAt: p.at });
  const plan = MarketingPlanApproval.safeParse({ id, client: p.client,
    period: marketingPeriodKey(o.record.period), approvedBy: by,
    approvedAt: p.at, budgets: { contentCreating: aed,
      boostingAndOthers: "0.00" },
    documents: [{ artifact: "budget-allocation", version: 1 }],
    standingReleases: [], charge: id,
    });
  if (!charge.success || !plan.success) {
    return { ok: false, why: "the approval is not whole" };
  }
  const c = await store.create(p.client, "charge", charge.data);
  if (!c.ok && c.code !== "exists") return { ok: false, why: c.message };
  const w = await store.create(p.client, "plan-approval", plan.data);
  return w.ok || w.code === "exists" ? { ok: true, id }
    : { ok: false, why: w.message };
}
