// The practice owner pays the period: the order waits for payment and a
// stand-in payment event opens it, through the same code as a verified
// provider event. No card is charged; the plan's documents are then
// approved one by one.
import { marketingPeriodOf } from "@payroll/contract";
import {
  marketingMoneyToFils,
} from "@payroll/engine/marketing";
import { marketingRecordPaidYes } from "@payroll/marketing/marketing";
import {
  applyPayEvent, scriptedPay, storeBook, supplierOf,
} from "@payroll/marketing-signup";
import type { Decisions } from "./decisions";
import type { Pilot } from "./host";

type Paid = { ok: true } | { ok: false; why: string };

/** Opens a practice order of `fils`; one already paid stays as it is. */
async function payOrder(p: Pilot, d: Decisions, fils: number,
  at: string): Promise<Paid> {
  const period = marketingPeriodOf(d.period);
  const owner = d.people.owner;
  if (!period || !owner) return { ok: false, why: "no period or no owner" };
  const id = `${d.client}-${d.period}`;
  const session = `practice-page-${id}`;
  const book = storeBook(p.ports.store, p.host.capabilities.billing);
  const had = await book.order(d.client, id);
  if (had?.state === "paid") return { ok: true };
  // the door's own save records what the page was made for
  if (!had) await book.saveOrder({
    id, client: d.client, period,
    service: "organic-social",
    lines: [{ kind: "service", description: "Practice plan", quantity: 1,
      unitFils: fils, netFils: fils }],
    netFils: fils, grossFils: fils, state: "awaiting-payment", session,
    briefYes: { at, by: owner.userId, hash: "0".repeat(64) },
    notices: [], createdAt: at });
  const done = await applyPayEvent({ book, pay: scriptedPay().port,
    supplier: supplierOf(process.env), now: () => new Date(at) },
  { id: `practice-${d.period}`, kind: "paid", session, client: d.client,
    period: id, amount: fils, currency: "AED" });
  return done.ok ? { ok: true } : { ok: false, why: done.message };
}

/** A practice client has paid once its intake is in, as a real one pays
 * after its brief: no plan work is done before payment (5dw). A practice
 * order stands at 0 (5ca). */
export async function pilotPaidOrder(p: Pilot, d: Decisions, at: string):
  Promise<void> {
  if (!d.people.owner || !marketingPeriodOf(d.period)) return;
  const paid = await payOrder(p, d, 0, at);
  if (!paid.ok) throw new Error(paid.why);
  // the payment approves the plan (level 1), as the order runner does
  await marketingRecordPaidYes(p.ports.store,
    { client: d.client, order: `${d.client}-${d.period}`, at });
}

export async function pilotPay(p: Pilot, d: Decisions, at: string):
  Promise<{ ok: true; amountFils: number } | { ok: false; why: string }> {
  const budget = await p.ports.store.get(d.client, "period-budget",
    d.period);
  const owner = d.people.owner;
  if (!budget.ok || !owner) {
    return { ok: false, why: "no period budget or no owner" };
  }
  const fils = marketingMoneyToFils(budget.record.budgets.contentCreating);
  if (fils === null) return { ok: false, why: "the budget is no amount" };
  const by = { ...owner, role: "client-owner" as const };
  await p.ports.store.create(d.client, "terms", { client: d.client, by, at,
    termsVersion: "practice", wordingHash: "0".repeat(64) });
  const paid = await payOrder(p, d, fils, at);
  if (!paid.ok) return paid;
  await marketingRecordPaidYes(p.ports.store,
    { client: d.client, order: `${d.client}-${d.period}`, at });
  return { ok: true, amountFils: fils };
}
