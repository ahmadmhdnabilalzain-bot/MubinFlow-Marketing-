// A client's shop in the live host. Money is taken online only through
// the client's own payment account: with none connected the order is
// paid on delivery, and ours is never used.
import type { Http } from "@payroll/marketing-pay-stripe";
import {
  approveRefund, buyerFromForm, checkDoor, confirmPayment, expireOrders,
  fail, inStock, markDelivered, placeOrder, releaseStock, startPayment,
  storedOrders, unreserved, type Cart, type Order, type PayDoor,
} from "@payroll/marketing-site-shop";
import { randomUUID } from "node:crypto";
import type { ProdHost } from "./build";
import { originOf } from "./commerce-booking";
import { lapse } from "./commerce-confirm";
import { ordersFull, plainWords, smallCart } from "./commerce-guard";
import {
  tellCancelled, tellOrder, tellPaid, tellPayDown, tellRefunded,
} from "./commerce-order-mail";
import { linkedDoor, noteDown } from "./commerce-pay";
import { queueTeamAlert } from "./runner-outbox";
import {
  catalogOf, commerceClients, policyOf, readSettings, type Saved,
} from "./commerce-settings";

/** `doorFor` stands in for the client's account in a test; a host gives
 * none, and the door is built from the account the client linked. */
export type CommerceDeps = {
  doorFor?: (client: string, account: string) =>
    PayDoor | undefined | Promise<PayDoor | undefined>;
  /** How Stripe is reached; `fetch` when none is given. */
  http?: Http;
};

export async function doorOf(h: ProdHost, deps: CommerceDeps,
  client: string, s?: Saved): Promise<PayDoor | undefined> {
  if (!s?.shop?.account) return undefined;
  const door = deps.doorFor
    ? await deps.doorFor(client, s.shop.account)
    : await linkedDoor(h, client, s.shop.account, deps.http);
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
  const door = await doorOf(h, deps, client, s);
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
  await store.update(id, (o) => o.confirmKey ? null
    : { ...o, confirmKey: key, from });
  // the page is opened first, so the mail says how it is really paid
  const pay = door && !placed.value.payment
    ? await openPage(h, client, s, door, id) : undefined;
  const order = await store.get(id) ?? placed.value;
  await tellOrder(h, client, order, order.payment && order.confirmKey
    ? `${originOf(h)}/site/${client}/confirm/order/${id}/${order.confirmKey}`
    : undefined);
  return pay ? { ok: true as const, value: order, pay }
    : { ok: true as const, value: order };
}

/** The payment page's address. A client's account that does not answer
 * loses no order: it is then paid on delivery, and the client is told. */
async function openPage(h: ProdHost, client: string, s: Saved,
  door: PayDoor, id: string): Promise<string | undefined> {
  const store = ordersOf(h, client);
  const back = `${originOf(h)}/site/${client}/shop/order/${id}`;
  const page = await startPayment(store, door, policyOf(s).merchant, id, back);
  if (page.ok) {
    await noteDown(h, client, false);
    return page.value.url;
  }
  if (page.code !== "door-down") return undefined;
  const cash = await store.update(id, (o) => !o.payRef
    && o.state === "awaiting-payment"
    ? { ...o, payment: "on-delivery", merchantRef: "on-delivery" } : null);
  if (cash) {
    await noteDown(h, client, true);
    await tellPayDown(h, client, cash);
  }
  return undefined;
}

/** What an order's money has come to, told once to both sides. */
async function settled(h: ProdHost, client: string, o: Order) {
  if (o.state === "paid") await tellPaid(h, client, o);
  if (o.state === "refunded") await tellRefunded(h, client, o);
}

/** Asks the client's account about one order: a signed event and the
 * buyer's return both come here. Asked again, nothing changes. False:
 * the account did not answer. */
export async function askDoor(h: ProdHost, client: string, door: PayDoor,
  id: string): Promise<boolean> {
  const store = ordersOf(h, client);
  await releaseStock(store, id);
  const r = await confirmPayment(store, door, id, h.time.iso());
  if (!r.ok) return false;
  await releaseStock(store, id);
  const now = await store.get(id);
  if (now) await settled(h, client, now);
  return true;
}

/** The order as it stands; the sweep asks the door about money. */
export async function orderState(h: ProdHost, client: string,
  id: string) {
  const o = await ordersOf(h, client).get(id);
  return o ? { ok: true as const, value: o }
    : fail<Order>("no-order", "no such order");
}

/** The client returns the whole total through their own account. */
export async function refundOrder(h: ProdHost, client: string, id: string,
  deps: CommerceDeps = {}) {
  const s = await readSettings(h, client);
  const store = ordersOf(h, client);
  const o = await store.get(id);
  if (!s?.shop || !o?.payRef || o.payment
    || !["paid", "fulfilled", "refund-requested"].includes(o.state)) {
    return fail<Order>("not-refundable", "no card money to return");
  }
  const door = await doorOf(h, deps, client, s);
  if (!door) return fail<Order>("no-door", "no Stripe account is linked");
  const was = o.state;
  await store.update(id, (x) => x.state === was && was !== "refund-requested"
    ? { ...x, state: "refund-requested" } : null);
  // the account itself refuses a payment that is not its own
  const merchant = { accountRef: door.account(), ownedBy: "client" as const,
    legalName: s.shop.seller };
  const done = await approveRefund(store, door, merchant, id,
    "client-owner").catch(() => fail<Order>("door-down", "no answer"));
  if (!done.ok) {
    if (was !== "refund-requested") {
      await store.update(id, (x) => x.state === "refund-requested"
        ? { ...x, state: was } : null);
    }
    return done;
  }
  if (!o.deliveredAt) await store.ledger((l) => unreserved(l, id));
  await tellRefunded(h, client, done.value);
  return done;
}

/** The client's own acts on an order. */
export async function clientOrderAct(h: ProdHost, client: string,
  id: string, act: "delivered" | "cancel" | "refund",
  deps: CommerceDeps = {}) {
  if (act === "refund") return refundOrder(h, client, id, deps);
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

/** A paid or refunded order is told once; a refund the door would not
 * make is the team's to settle. */
async function afterSweep(h: ProdHost, client: string,
  env: Record<string, string | undefined>) {
  const team = env.MARKETING_OPERATIONS_EMAIL;
  for (const o of await ordersOf(h, client).all()) {
    await settled(h, client, o);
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
    const s = await readSettings(h, client);
    if (!s) continue;
    await lapse(h, client, s);
    if (!s.shop) continue;
    await expireOrders(ordersOf(h, client),
      await doorOf(h, deps, client, s), h.time.iso());
    await afterSweep(h, client, process.env);
  }
}
