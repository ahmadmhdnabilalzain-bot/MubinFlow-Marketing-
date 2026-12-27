// The practice owner pays the period: the order is kept as paid and the
// payment's own call writes the plan, as in the real flow. No card is
// charged here; the plan's documents are then approved one by one.
import { marketingPeriodOf } from "@payroll/contract";
import {
  marketingMoneyToFils,
} from "@payroll/engine/marketing";
import {
  marketingRecordPaidBudget, marketingRecordPaidYes,
} from "@payroll/marketing/marketing";
import type { Decisions } from "./decisions";
import type { Pilot } from "./host";

/** A practice client has paid once its intake is in, as a real one pays
 * after its brief: no plan work is done before payment (5dw). A practice
 * order stands at 0 (5ca). */
export async function pilotPaidOrder(p: Pilot, d: Decisions, at: string):
  Promise<void> {
  const period = marketingPeriodOf(d.period);
  const owner = d.people.owner;
  if (!period || !owner) return;
  const w = await p.ports.store.create(d.client, "signup-order", {
    id: `${d.client}-${d.period}`, client: d.client, period,
    tier: "standard", service: "organic-social",
    lines: [{ kind: "service", description: "Practice plan", quantity: 1,
      unitFils: 0, netFils: 0 }],
    netFils: 0, grossFils: 0, state: "paid",
    briefYes: { at, by: owner.userId, hash: "0".repeat(64) }, paidAt: at,
    notices: [], createdAt: at });
  if (!w.ok && w.code !== "exists") throw new Error(w.message);
}

export async function pilotPay(p: Pilot, d: Decisions, at: string):
  Promise<{ ok: true; amountFils: number } | { ok: false; why: string }> {
  const store = p.ports.store;
  const period = marketingPeriodOf(d.period);
  const budget = await store.get(d.client, "period-budget", d.period);
  const owner = d.people.owner;
  if (!period || !budget.ok || !owner) {
    return { ok: false, why: "no period budget or no owner" };
  }
  const fils = marketingMoneyToFils(budget.record.budgets.contentCreating);
  if (fils === null) return { ok: false, why: "the budget is no amount" };
  const order = `${d.client}-${d.period}`;
  const by = { ...owner, role: "client-owner" as const };
  await store.create(d.client, "terms", { client: d.client, by, at,
    termsVersion: "practice", wordingHash: "0".repeat(64) });
  await store.create(d.client, "signup-order", { id: order,
    client: d.client, period, tier: "standard", service: "organic-social",
    lines: [{ kind: "service", description: "Practice plan", quantity: 1,
      unitFils: fils, netFils: fils }],
    netFils: fils, grossFils: fils, state: "paid",
    briefYes: { at, by: owner.userId, hash: "0".repeat(64) }, paidAt: at,
    notices: [], createdAt: at });
  const event = { id: `practice-${d.period}`, amountFils: fils };
  await store.create(d.client, "signup-payment", { id: event.id,
    client: d.client, order, kind: "paid", amountFils: fils, at });
  const made = await marketingRecordPaidBudget(store,
    { client: d.client, order, event, at });
  await marketingRecordPaidYes(store, { client: d.client, order, at });
  return made.ok ? { ok: true, amountFils: fils } : made;
}
