// The public shop routes under /site/<client>/.
import { randomUUID } from "node:crypto";
import { esc, money, type Cart } from "@payroll/marketing-site-shop";
import type { ProdHost } from "./build";
import { note, page, say, shopPage, type Ctx } from "./commerce-pages";
import type { Saved } from "./commerce-settings";
import type { Order } from "@payroll/marketing-site-shop";
import {
  askDoor, doorOf, orderNow, orderState, shopStock, type CommerceDeps,
} from "./commerce-shop";

const ID = /^[0-9a-f-]{36}$/;

/** What the buyer typed. The card guard reads these only: the page's
 * own order number and counts are digits that are no card. */
const typed = (form: Record<string, string>) => Object.fromEntries(
  ["name", "phone", "email", "emirate", "address"]
    .map((k) => [k, form[k] ?? ""]));

const cartOf = (form: Record<string, string>): Cart => ({
  lines: Object.entries(form).flatMap(([k, v]) =>
    k.startsWith("qty_") && Number(v) > 0
      ? [{ productId: k.slice(4), qty: Number(v) }] : []) });

export async function shopFront(h: ProdHost, deps: CommerceDeps, c: Ctx,
  client: string, s: Saved, add: string | null): Promise<Response> {
  const left = await shopStock(h, client, s);
  return shopPage(c, s, { action: `${c.base}/shop/order`, order:
    randomUUID(), online: !!await doorOf(h, deps, client, s), add,
  left: left.products });
}

/** Which line says how this order stands. */
const stateLine = (o: Order) => {
  if (o.state === "cancelled") {
    return o.cancelledBy === "shop" ? "byShop" : "lapsed";
  }
  if (o.state === "refunded" || o.state === "refund-requested") {
    return o.stockReleased ? "late"
      : o.state === "refunded" ? "refunded" : "refunding";
  }
  return o.payment ? "payDelivery" : o.state === "awaiting-payment"
    ? "unpaid" : "paid";
};

/** The order's own page: what was placed and how it is paid. `back`
 * is given when the buyer returns from the payment page: the account is
 * asked before the page says how the order stands. */
export async function orderPage(h: ProdHost, c: Ctx, client: string,
  s: Saved, id: string, back?: CommerceDeps, pay?: string):
Promise<Response> {
  let r = await orderState(h, client, id);
  if (!r.ok) {
    return note(c, say(c, "shopTitle"), "closedPage", `${c.base}/shop`, 404);
  }
  if (back && r.value.payRef) {
    const door = await doorOf(h, back, client, s);
    if (door && await askDoor(h, client, door, id)) {
      const now = await orderState(h, client, id);
      if (now.ok) r = now;
    }
  }
  const o = r.value;
  const state = stateLine(o);
  // the pay address is kept on the order, so a reload still offers it
  const url = pay ?? (o.payment ? undefined : o.payUrl);
  const link = url && o.state === "awaiting-payment"
    ? `<a class="act" href="${esc(url)}">${say(c, "payNow")}</a>` : "";
  const lines = o.lines.map((l) => {
    const p = s.shop!.products.find((x) => x.id === l.productId);
    const what = esc(p?.name[c.lang] ?? l.productId);
    return `<li><bdi>${l.qty} × ${what}</bdi>`
      + ` — <bdi>${money(l.unitFils * l.qty, c.lang)}</bdi></li>`;
  }).join("");
  const placed = esc(say(c, "placed", { id: o.id }))
    .replace(esc(o.id), `<bdi dir="ltr">${esc(o.id)}</bdi>`);
  return page(c, say(c, "shopTitle"), `<p>${placed}</p>`
    + `<div class="sum"><ul>${lines}</ul><p>${
      say(c, "site-shop.delivery")}: ${money(o.deliveryFils, c.lang)}</p>`
    + `<p><strong>${say(c, "orderTotal",
      { total: money(o.totalFils, c.lang) })}</strong></p><p>${
      say(c, s.shop!.vat === "included" ? "vatIncluded" : "vatNone")}</p>`
    + `${o.payment && !o.confirmedAt && o.state === "awaiting-payment"
      ? `<p>${say(c, "confirmNote")}</p>` : ""}</div>`
    + `<p role="status">${say(c, state)}</p>${link}`);
}

export async function shopPost(h: ProdHost, deps: CommerceDeps, c: Ctx,
  client: string, s: Saved, form: Record<string, string>, from: string):
Promise<Response> {
  const at = `${c.base}/shop`, title = say(c, "shopTitle");
  const long = Object.values(form).some((v) => v.length > 300);
  if (!ID.test(form.order ?? "") || long) {
    return note(c, title, "badForm", at, 400);
  }
  const r = await orderNow(h, deps, client, s, form.order!, cartOf(form),
    typed(form), from);
  if (!r.ok) {
    if (r.code === "too-many") return note(c, title, "tooMany", at, 429);
    return note(c, title, r.code === "no-stock" ? "noStock" : "badForm", at,
      409);
  }
  const pay = "pay" in r ? String(r.pay) : undefined;
  return orderPage(h, c, client, s, r.value.id, undefined, pay);
}
