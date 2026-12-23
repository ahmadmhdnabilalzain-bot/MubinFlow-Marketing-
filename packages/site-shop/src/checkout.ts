// Checkout: the buyer's form to an order awaiting payment. UAE only
// (LEDGER 4fq): an emirate, a +971 mobile, AED. Nothing opens until the
// client has given the refund rule and the delivery fee for the emirate.
import type { Catalog } from "./catalog";
import { arabicDigits, findCardData } from "./card-guard";
import { MAX_QTY } from "./cart";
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

/** Builds the order from the cart; takes the stock it holds. */
export function placeOrder(args: {
  id: string; cart: Cart; catalog: Catalog; policy: Policy;
  buyer: Buyer; now: string;
}): Result<Order> {
  const { id, cart, catalog, policy, buyer, now } = args;
  if (cart.lines.length === 0) return fail("empty-cart", "the cart is empty");
  const ready = policyReady(policy, buyer.emirate);
  if (!ready.ok) return ready;
  const priced = priceLines(cart, catalog);
  if (!priced.ok) return priced;
  const lines = priced.value;
  for (const l of lines) {
    const p = catalog.products.get(l.productId)!;
    catalog.products.set(p.id, { ...p, stock: p.stock - l.qty });
  }
  const goods = lines.reduce((s, l) => s + l.unitFils * l.qty, 0);
  const deliveryFils = policy.delivery[buyer.emirate]!.fils;
  return ok({ id, lines, deliveryFils, totalFils: goods + deliveryFils,
    buyer, merchantRef: policy.merchant.accountRef,
    state: "awaiting-payment", placedAt: now });
}
