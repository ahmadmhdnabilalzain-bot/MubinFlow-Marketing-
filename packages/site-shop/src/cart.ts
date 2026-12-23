// The cart: plain data and pure functions. It holds product ids and
// counts, nothing about the buyer and nothing about payment.
import type { Catalog } from "./catalog";
import { fail, ok, type Cart, type Result } from "./types";

export const emptyCart = (): Cart => ({ lines: [] });
export const MAX_QTY = 99;

/** Sets a line's count; zero removes it. Never past the stock held. */
export function setQty(
  cart: Cart, catalog: Catalog, productId: string, qty: number,
): Result<Cart> {
  const p = catalog.products.get(productId);
  if (!p) return fail("no-product", `${productId} is not in the shop`);
  if (!Number.isInteger(qty) || qty < 0 || qty > MAX_QTY) {
    return fail("bad-qty", `${productId}: ${qty} is not a usable count`);
  }
  if (qty > p.stock) {
    return fail("no-stock", `${productId}: only ${p.stock} in stock`);
  }
  const rest = cart.lines.filter((l) => l.productId !== productId);
  return ok({ lines: qty === 0 ? rest : [...rest, { productId, qty }] });
}

/** Adds to what is there. */
export function addToCart(
  cart: Cart, catalog: Catalog, productId: string, qty = 1,
): Result<Cart> {
  const have = cart.lines.find((l) => l.productId === productId)?.qty ?? 0;
  return setQty(cart, catalog, productId, have + qty);
}

/** Sum of the client's own prices; no tax, discount or fee added. */
export function subtotalFils(cart: Cart, catalog: Catalog): number {
  let sum = 0;
  for (const l of cart.lines) {
    sum += (catalog.products.get(l.productId)?.price.fils ?? 0) * l.qty;
  }
  return sum;
}
