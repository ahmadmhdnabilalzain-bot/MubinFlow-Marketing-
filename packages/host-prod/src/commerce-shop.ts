// A client's shop in the live host. Money is taken online only through
// the client's own payment account: with none connected the order is
// paid on delivery, and ours is never used.
import { apart } from "./each-record";
import {
  buyerFromForm, checkDoor, expireOrders, fail, inStock,
  markDelivered, placeOrder, releaseStock, startPayment,
  storedOrders, type Cart, type Order, type PayDoor,
} from "@payroll/marketing-site-shop";
import { randomUUID } from "node:crypto";
import type { ProdHost } from "./build";
import { originOf } from "./commerce-booking";
import { lapse } from "./commerce-confirm";
import { ordersFull, plainWords, smallCart } from "./commerce-guard";
import { tellCancelled, tellOrder, tellPaid } from "./commerce-order-mail";
import { queueTeamAlert } from "./runner-outbox";
import {
  catalogOf, commerceClients, policyOf, readSettings, type Saved,
} from "./commerce-settings";

/** The client's own payment door, when one is connected. No host gives
 * one yet, so every shop is paid on delivery. */
export type CommerceDeps = {
  doorFor?: (client: string, account: string) => PayDoor | undefined;
};

export function doorOf(deps: CommerceDeps, client: string, s?: Saved):
PayDoor | undefined {
  if (!s?.shop?.account) return undefined;
  const door = deps.doorFor?.(client, s.shop.account);
  return door && checkDoor(door, policyOf(s).merchant).ok ? door
    : undefined;
}

export const ordersOf = (h: ProdHost, client: string) =>
  storedOrders(h.ports.store, client);

/** What is left to sell. A read changes no order: the timed sweep
 * (`commerceSweep`) alone lets go of what was not paid. */
export const shopStock = (h: ProdHost, client: string, s: Saved) =>
  inStock(ordersOf(h, client), catalogOf(s));

/** Places the order; with the client's door, opens its payment page. */
export async function orderNow(h: ProdHost, deps: CommerceDeps,
  client: string, s: Saved, id: string, cart: Cart,
  form: Record<string, string>, from: string) {
  const buyer = buyerFromForm(form);
  if (!buyer.ok) return buyer;
  if (!smallCart(cart) || !plainWords(buyer.value.name)
    || !plainWords(buyer.value.address)) {
    return fail<Order>("bad-buyer", "not a usable order");
  }
  const door = doorOf(deps, client, s);
  const store = ordersOf(h, client);
  if (!await store.get(id)
    && ordersFull(await store.all(), buyer.value, from)) {
    return fail<Order>("too-many", "too many open orders");
  }
  const placed = await placeOrder({ id, cart, catalog: catalogOf(s),
    policy: policyOf(s), buyer: buyer.value, now: h.time.iso(), store,
    ...(door ? {} : { payment: "on-delivery" as const }) });
  if (!placed.ok) return placed;
  const key = randomUUID();
  const kept = await store.update(id, (o) => o.confirmKey ? null
    : { ...o, confirmKey: key, from });
  await tellOrder(h, client, placed.value, kept && kept.payment
    ? `${originOf(h)}/site/${client}/confirm/order/${id}/${key}`
    : undefined);
  if (!door || placed.value.payment) return placed;
  const back = `${originOf(h)}/site/${client}/shop/order/${id}`;
  const page = await startPayment(store, door, policyOf(s).merchant, id, back);
  return page.ok ? { ...placed, pay: page.value.url } : placed;
}

/** The order as it stands; the sweep asks the door about money. */
export async function orderState(h: ProdHost, client: string,
  id: string) {
  const o = await ordersOf(h, client).get(id);
  return o ? { ok: true as const, value: o }
    : fail<Order>("no-order", "no such order");
}

/** The client's own acts on an order. */
export async function clientOrderAct(h: ProdHost, client: string,
  id: string, act: "delivered" | "cancel") {
  const store = ordersOf(h, client);
  if (act === "delivered") return markDelivered(store, id, h.time.iso());
  // only an order no money was taken for can be cancelled here
  const gone = await store.update(id, (o) => o.payment === "on-delivery"
    && o.state === "awaiting-payment"
    ? { ...o, state: "cancelled", cancelledBy: "shop" } : null);
  if (!gone) return fail<Order>("not-cancellable", "this order stays");
  await releaseStock(store, id);
  await tellCancelled(h, client, gone);
  return { ok: true as const, value: gone };
}

/** A paid order is told once; a refund the door would not make is the
 * team's to settle. */
async function afterSweep(h: ProdHost, client: string,
  env: Record<string, string | undefined>) {
  const team = env.MARKETING_OPERATIONS_EMAIL;
  for (const o of await ordersOf(h, client).all()) {
    if (o.state === "paid") await tellPaid(h, client, o);
    if (o.state === "refund-requested" && o.stockReleased && team) {
      await queueTeamAlert(h.db, { id: `late-refund-${client}-${o.id}`,
        to: team, subject: `A refund failed: order ${o.id}`,
        text: `Client ${client}, order ${o.id}: paid after it expired `
          + "and the door did not return the money." }, h.time.iso());
    }
  }
}

/** One pass of the runner over every client's bookings and shop. */
export async function commerceSweep(h: ProdHost, deps: CommerceDeps = {}) {
  for (const client of await commerceClients(h)) {
    await apart(h, client, { kind: "shop", id: client }, async () => {
      const s = await readSettings(h, client);
      if (!s) return;
      await lapse(h, client, s);
      if (!s.shop) return;
      await expireOrders(ordersOf(h, client), doorOf(deps, client, s),
        h.time.iso());
      await afterSweep(h, client, process.env);
    });
  }
}
