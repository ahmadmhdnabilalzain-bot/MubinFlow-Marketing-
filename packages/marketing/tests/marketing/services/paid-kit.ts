// The one set-up of a paid client (LEDGER 5dr): an order is paid by the
// client's yes to the whole brief and the payment, as in the real flow.
import { marketingPeriodFrom } from "@payroll/contract";
import {
  marketingRecordPaidBudget,
} from "../../../src/marketing/services/pay-period";

export const PERIOD = "2026-12-01-31d";

type Store = { create: (...a: any[]) => Promise<any> };
type Rig = { client: string; host: { ports: { store: Store } } };

/** A paid order of this client, the yes given by `by`. */
export async function paidOrder(r: Rig, o: { service?: string;
  start?: string; days?: number; by?: string; id?: string;
  package?: 1 | 2 } = {}) {
  const period = marketingPeriodFrom(o.start ?? "2026-12-01",
    o.days ?? 31)!;
  const at = "2026-12-01T09:00:00.000Z";
  const by = o.by ?? "u-owner-1";
  const made = await r.host.ports.store.create(r.client, "signup-order", {
    id: o.id ?? `${r.client}-${period.start}-${period.days}d`,
    client: r.client, period, tier: "standard",
    service: o.service ?? "organic-social",
    ...(o.package ? { package: o.package } : {}),
    lines: [{ kind: "service", description: "Plan", quantity: 1,
      unitFils: 100_000, netFils: 100_000 }],
    netFils: 100_000, grossFils: 100_000, state: "paid",
    briefYes: { at, by, hash: "a".repeat(64) }, paidAt: at,
    notices: [], createdAt: at } as never);
  if (!made.ok) throw new Error(made.message);
  return `${period.start}-${period.days}d`;
}

export const NAME_CARDS = [{ id: "00000000-0000-4000-8000-000000000003",
  item: "extra-card-name" },
  { id: "00000000-0000-4000-8000-000000000004", item: "extra-card-name" }];

/** The owner's top-up of two name cards (20.00): the call that takes
 * money once a period is paid. */
export const topUpInput = (r: { owner: string; client: string },
  cardRef: string, id = "00000000-0000-4000-8000-000000000006",
  over: object = {}) => ({ session: r.owner, client: r.client, id,
  period: PERIOD, cardRef, reason: "More", pieces: NAME_CARDS, ...over });

/** Money already taken for the period, as the store holds it. */
export async function chargeOnFile(r: Rig, amount: string) {
  const asked = await r.host.ports.store.create(r.client, "top-up", {
    id: "00000000-0000-4000-8000-000000000006", client: r.client,
    period: PERIOD, amount, reason: "More",
    requestedBy: { userId: "u-owner-1", name: "Sam Owner",
      role: "client-owner" },
    charge: "00000000-0000-4000-8000-0000000000c1",
    requestedAt: "2026-12-01T09:00:00.000Z" } as never);
  if (!asked.ok) throw new Error(asked.message);
  const made = await r.host.ports.store.create(r.client, "charge", {
    id: "00000000-0000-4000-8000-0000000000c1", client: r.client,
    providerRef: "ch_on_file", amount, state: "succeeded",
    for: { kind: "top-up", topUp: "00000000-0000-4000-8000-000000000006",
      topUpAmount: amount },
    chargedAt: "2026-12-01T09:00:00.000Z" } as never);
  if (!made.ok) throw new Error(made.message);
}

/** The order paid and its plan written by the payment's own call. */
export async function paidPlan(r: Rig) {
  const order = `${r.client}-${PERIOD}`;
  await paidOrder(r, { id: order });
  const store = r.host.ports.store as any;
  const at = "2026-12-01T09:00:00.000Z";
  const event = { id: "evt_paid_1", amountFils: 150_000 };
  await store.create(r.client, "terms", { client: r.client, at,
    by: { userId: "u-owner-1", name: "Sam Owner", role: "client-owner" },
    termsVersion: "t1", wordingHash: "a".repeat(64) });
  const paid = await store.create(r.client, "signup-payment", { id:
    event.id, client: r.client, order, kind: "paid",
    amountFils: event.amountFils, at });
  if (!paid.ok) throw new Error(paid.message);
  const made = await marketingRecordPaidBudget(store,
    { client: r.client, order, event, at });
  if (!made.ok) throw new Error(made.why);
}
