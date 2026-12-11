// The cart and the way to the checkout. A cart is made with Shopify's
// cart mutations and answers a `checkoutUrl`: the shopper is sent
// there and pays on Shopify's own page, so no card number, discount
// rule, tax or shipping rate is ours to touch (shopify.dev/docs/api/
// storefront/latest, cartCreate, cartLinesAdd, Cart, read 2026-12-11).
// Every input is checked before a call; the checkout address is kept
// only if it is on the client's own store or a host the host named.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { gql, tidy, type Ans, type Json } from "./call";
import type { Ctx, Store } from "./ctx";
import { contextOf, currencyWarnings, marketOf } from "./market";
import * as q from "./queries";
import { cart as shapeCart } from "./shape";

type In = Json | null | undefined;
const bad = (m: string) => marketingRefuse("invalid-input", m);
const VARIANT = /^gid:\/\/shopify\/ProductVariant\/\d{1,20}$/;
const LINE = /^gid:\/\/shopify\/CartLine\/[A-Za-z0-9_.?=&-]{1,200}$/;
const CART = /^gid:\/\/shopify\/Cart\/[A-Za-z0-9_.?=&-]{1,200}$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;
const MAX_LINES = 50, MAX_QTY = 250;

const qty = (n: unknown, min: number) => Number.isInteger(n)
  && (n as number) >= min && (n as number) <= MAX_QTY;

function lines(v: unknown, kind: "add" | "update") {
  if (!Array.isArray(v) || v.length < 1 || v.length > MAX_LINES) {
    return bad(`lines: 1 to ${MAX_LINES} lines`);
  }
  const out: Json[] = [];
  for (const l of v as Json[]) {
    const quantity = l?.quantity ?? 1;
    if (kind === "add" && !(VARIANT.test(l?.variant) && qty(quantity, 1))) {
      return bad("each line needs variant (a ProductVariant id) and a "
        + `quantity from 1 to ${MAX_QTY}`);
    }
    if (kind === "update" && !(LINE.test(l?.id) && qty(quantity, 0))) {
      return bad("each update needs id (a CartLine id) and a quantity "
        + `from 0 to ${MAX_QTY}`);
    }
    out.push(kind === "add" ? { merchandiseId: l.variant, quantity }
      : { id: l.id, quantity });
  }
  return { ok: true as const, out };
}

/** The checkout address if it is https on a host this store owns. */
export function checkoutUrlOk(url: string, s: Store): boolean {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && [s.domain,
      ...(s.checkoutHosts ?? [])].includes(u.hostname);
  } catch { return false; }
}

function answer(payload: Json | undefined, s: Store, m:
  Parameters<typeof currencyWarnings>[0]) {
  const errs: Json[] = payload?.userErrors ?? [];
  if (errs.length) return bad("Shopify refused the cart: " + errs
    .map((e) => tidy(e?.message, 120)).join("; "));
  if (!payload?.cart) return marketingRefuse("platform-error",
    "Shopify answered with no cart");
  const cart = shapeCart(payload.cart);
  if (!checkoutUrlOk(cart.checkoutUrl, s)) return marketingRefuse(
    "platform-error", "the checkout address is not on the client's store "
      + "or a host named for it; it was not passed on");
  return marketingOk({ market: m, cart, checkout: { url: cart.checkoutUrl },
    warnings: currencyWarnings(m, payload.cart) });
}

async function run(ctx: Ctx, client: string, input: In, query: string,
  vars: (m: ReturnType<typeof contextOf>) => Json, key: string): Ans<object> {
  const m = marketOf(input);
  if (!("market" in m)) return m;
  const buyerIp = typeof input?.buyerIp === "string" ? input.buyerIp
    : undefined;
  const r = await gql(ctx, client, { query, variables: {
    ...contextOf(m.market), ...vars(contextOf(m.market)) },
  ...(buyerIp ? { buyerIp } : {}) });
  if (!r.ok) return r;
  return answer(r.data[key], r.store, m.market);
}

const cartId = (input: In) => typeof input?.cartId === "string"
  && CART.test(input.cartId) ? null : bad("cartId: a Cart id");

export async function create(ctx: Ctx, client: string, input: In):
Ans<object> {
  const l = lines(input?.lines, "add");
  if (!l.ok) return l;
  const email = input?.email;
  if (email !== undefined && !(typeof email === "string"
    && EMAIL.test(email))) return bad("email: an address, or leave it out");
  const m = marketOf(input);
  if (!("market" in m)) return m;
  return run(ctx, client, input, q.CART_CREATE, () => ({ input: {
    lines: l.out, buyerIdentity: { countryCode: m.market.country,
      ...(email ? { email } : {}) } } }), "cartCreate");
}

export async function add(ctx: Ctx, client: string, input: In):
Ans<object> {
  const bad1 = cartId(input), l = lines(input?.lines, "add");
  if (bad1) return bad1;
  if (!l.ok) return l;
  return run(ctx, client, input, q.CART_ADD, () => ({
    cartId: input?.cartId, lines: l.out }), "cartLinesAdd");
}

export async function update(ctx: Ctx, client: string, input: In):
Ans<object> {
  const bad1 = cartId(input), l = lines(input?.lines, "update");
  if (bad1) return bad1;
  if (!l.ok) return l;
  return run(ctx, client, input, q.CART_UPDATE, () => ({
    cartId: input?.cartId, lines: l.out }), "cartLinesUpdate");
}

export async function remove(ctx: Ctx, client: string, input: In):
Ans<object> {
  const bad1 = cartId(input), ids = input?.lineIds;
  if (bad1) return bad1;
  if (!Array.isArray(ids) || ids.length < 1 || ids.length > MAX_LINES
    || !ids.every((x) => LINE.test(x))) return bad("lineIds: 1 to "
    + `${MAX_LINES} CartLine ids`);
  return run(ctx, client, input, q.CART_REMOVE, () => ({
    cartId: input?.cartId, lineIds: ids }), "cartLinesRemove");
}

export async function get(ctx: Ctx, client: string, input: In):
Ans<object> {
  const bad1 = cartId(input);
  if (bad1) return bad1;
  const m = marketOf(input);
  if (!("market" in m)) return m;
  const r = await gql(ctx, client, { query: q.CART_GET, variables: {
    ...contextOf(m.market), cartId: input?.cartId } });
  if (!r.ok) return r;
  if (!r.data.cart) return marketingRefuse("not-found",
    "no such cart: it may have expired; make a new one");
  return answer({ cart: r.data.cart, userErrors: [] }, r.store, m.market);
}

/** The redirect: only an address that belongs to the client's store. */
export function checkoutRedirect(ctx: Ctx, client: string, input: In):
Ans<{ url: string }> {
  const s = ctx.o.store(client);
  const u = input?.checkoutUrl;
  if (!s) return Promise.resolve(marketingRefuse("not-connected",
    "no Shopify store is set for this client"));
  if (typeof u !== "string" || !checkoutUrlOk(u, s)) {
    return Promise.resolve(bad("checkoutUrl: https, on the client's "
      + "store or a host named for it"));
  }
  return Promise.resolve(marketingOk({ url: u }));
}
