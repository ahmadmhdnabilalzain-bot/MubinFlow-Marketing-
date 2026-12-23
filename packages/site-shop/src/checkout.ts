// Checkout: the buyer's form to an order awaiting payment. UAE only
// (LEDGER 4fq): an emirate, a +971 mobile, AED. Nothing opens until the
// client has given the refund rule and the delivery fee for the emirate.
import type { Catalog } from "./catalog";
import { arabicDigits, findCardData } from "./card-guard";
import { MAX_QTY } from "./cart";
import type { OrderStore } from "./orders";
import { reserved, sameLines, unreserved } from "./stock";
import {
  EMIRATES, fail, ok, type Buyer, type Cart, type Emirate, type Order,
  type Policy, type Result,
} from "./types";

const UAE_MOBILE = /^\+9715[0245689]\d{7}$/;

/** Reads the form fields into a buyer; refuses what is not UAE. */
export function buyerFromForm(
  form: Record<string, string>,
): Result<Buyer> {
  const card = findCardData(form);
  if (card) return fail("card-data", `the field ${card} must stay empty`);
  const phone = arabicDigits(form.phone ?? "").replace(/[ -]/g, "");
  if (!UAE_MOBILE.test(phone)) {
    return fail("bad-phone", "a UAE mobile number (+9715...) is needed");
  }
  const emirate = form.emirate as Emirate;
  if (!EMIRATES.includes(emirate)) {
    return fail("bad-emirate", "delivery is within the UAE emirates only");
  }
  const name = (form.name ?? "").trim();
  const address = (form.address ?? "").trim();
  if (!name || address.length < 5) {
    return fail("bad-buyer", "name and a delivery address are needed");
  }
  const email = (form.email ?? "").trim();
  return ok({ name, phone, emirate, address,
    ...(email ? { email } : {}) });
}

/** The checkout is closed until the client has set these. */
export function policyReady(policy: Policy, emirate: Emirate): Result<true> {
  const r = policy.refund;
  if (r.statedBy !== "client" || !r.text.en || !r.text.ar ||
      !Number.isInteger(r.windowDays) || r.windowDays < 0) {
    return fail("no-refund-rule", "the client's refund rule is not set");
  }
  if (!policy.delivery[emirate]) {
    return fail("no-delivery", `the client does not deliver to ${emirate}`);
  }
  return ok(true);
}

/** Prices each line from the catalogue; refuses what is not in stock. */
function priceLines(cart: Cart, catalog: Catalog): Result<Order["lines"]> {
  const lines: Order["lines"] = [];
  // the cart comes back from the browser: nothing in it is taken on trust
  const seen = new Set<string>();
  for (const l of cart.lines) {
    if (!Number.isInteger(l.qty) || l.qty < 1 || l.qty > MAX_QTY
      || seen.has(l.productId)) {
      return fail("bad-qty", `${l.productId}: not a usable count`);
    }
    seen.add(l.productId);
    const p = catalog.products.get(l.productId);
    if (!p || l.qty > p.stock) {
      return fail("no-stock", `${l.productId} is no longer available`);
    }
    lines.push({ productId: p.id, qty: l.qty, unitFils: p.price.fils });
  }
  return ok(lines);
}

/** The same order asked again, or another one under its id. */
function asAsked(had: Order, cart: Cart, buyer: Buyer): Result<Order> {
  const same = (["name", "phone", "email", "emirate", "address"] as const)
    .every((k) => had.buyer[k] === buyer[k]);
  return sameLines(had.lines, cart.lines) && same
    ? ok(had) : fail("order-exists", `order ${had.id} is another order`);
}

/** Saves the order whose lines `take` holds. Asked twice at once, one
 * call's failed write never leaves the other's order without stock. */
async function keep(
  store: OrderStore, order: Order, by: string,
  take: () => Promise<boolean>,
): Promise<Result<Order>> {
  let saved: Order;
  try { saved = await store.create(order); } catch (e) {
    if (!await store.get(order.id)) {
      await store.ledger((l) => unreserved(l, order.id, by));
    }
    throw e;
  }
  // a twin whose write failed may have let the lines go meanwhile
  if (saved.state === "awaiting-payment" && !await take()) {
    await store.put({ ...saved, state: "cancelled", stockReleased: true });
    return fail("no-stock", "an item is no longer available");
  }
  return ok(saved);
}

/** Takes the stock and keeps the order; refused, nothing is taken. The
 * same order asked again gives the first one back. */
export async function placeOrder(args: {
  id: string; cart: Cart; catalog: Catalog; policy: Policy;
  buyer: Buyer; now: string; store: OrderStore;
  /** No online payment: paid when the goods arrive. */
  payment?: "on-delivery";
}): Promise<Result<Order>> {
  const { id, cart, catalog, policy, buyer, now, store } = args;
  if (cart.lines.length === 0) return fail("empty-cart", "the cart is empty");
  const had = await store.get(id);
  if (had) return asAsked(had, cart, buyer);
  const ready = policyReady(policy, buyer.emirate);
  if (!ready.ok) return ready;
  const priced = priceLines(cart, catalog);
  if (!priced.ok) return priced;
  const lines = priced.value;
  const by = globalThis.crypto.randomUUID();
  const take = async () => {
    let took = false;
    await store.ledger((l) => {
      const next = reserved(l, catalog, id, lines, by);
      took = !!next;
      return next;
    });
    return took;
  };
  if (!await take()) return fail("no-stock", "an item is no longer available");
  const goods = lines.reduce((s, l) => s + l.unitFils * l.qty, 0);
  const deliveryFils = policy.delivery[buyer.emirate]!.fils;
  const kept = await keep(store, { id, lines, deliveryFils,
    totalFils: goods + deliveryFils, buyer,
    merchantRef: args.payment ?? policy.merchant.accountRef,
    ...(args.payment ? { payment: args.payment } : {}),
    state: "awaiting-payment", placedAt: now }, by, take);
  return kept.ok ? asAsked(kept.value, cart, buyer) : kept;
}
