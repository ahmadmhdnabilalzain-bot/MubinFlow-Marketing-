// The mail about an order, to the buyer and to the client, by the
// products' own names.
import { money, type Order } from "@payroll/marketing-site-shop";
import type { ProdHost } from "./build";
import { toClient, toVisitor } from "./commerce-outbox";
import { readSettings } from "./commerce-settings";

const goodsOf = async (h: ProdHost, client: string, o: Order) => {
  const products = (await readSettings(h, client))?.shop?.products ?? [];
  return o.lines.map((l) => `${l.qty} x ${products.find((p) =>
    p.id === l.productId)?.name.en ?? l.productId}`).join("\n");
};

export async function tellOrder(h: ProdHost, client: string, o: Order,
  confirm?: string) {
  const total = money(o.totalFils, "en");
  const how = o.payment ? "to be paid on delivery" : "to be paid online";
  const goods = await goodsOf(h, client, o);
  const ask = confirm ? `\n\nConfirm within 24 hours: ${confirm}` : "";
  await toVisitor(h, { id: `order-${client}-${o.id}`, client,
    to: o.buyer.email ?? "", subject: `Your order ${o.id}`,
    en: `Order ${o.id}\n${goods}\nTotal ${total}, ${how}.${ask}` });
  const call = o.buyer.email ? ""
    : "\nCall them: they left no email, so confirm it yourself.";
  await toClient(h, { id: `order-${client}-${o.id}-client`, client,
    subject: `New order ${o.id}: ${total}`,
    en: `${goods}\nTotal ${total}, ${how}.\n${o.buyer.name}, `
      + `${o.buyer.phone}\n${o.buyer.address}, ${o.buyer.emirate}${call}` });
}

export async function tellCancelled(h: ProdHost, client: string, o: Order) {
  const why = o.cancelledBy === "shop" ? "The shop cancelled it."
    : "It was not confirmed in time.";
  await toVisitor(h, { id: `order-${client}-${o.id}-gone`, client,
    to: o.buyer.email ?? "", subject: `Your order ${o.id} is cancelled`,
    en: `Order ${o.id} is cancelled. ${why}\n`
      + `${await goodsOf(h, client, o)}` });
}

export async function tellPaid(h: ProdHost, client: string, o: Order) {
  const text = `Order ${o.id} is paid: ${money(o.totalFils, "en")}.\n`
    + await goodsOf(h, client, o);
  await toVisitor(h, { id: `paid-${client}-${o.id}`, client,
    to: o.buyer.email ?? "", subject: `Order ${o.id} is paid`, en: text });
  await toClient(h, { id: `paid-${client}-${o.id}-client`, client,
    subject: `Order ${o.id} is paid`, en: text });
}

/** The money went back through the client's account: told once. */
export async function tellRefunded(h: ProdHost, client: string, o: Order) {
  const text = `Order ${o.id}: ${money(o.totalFils, "en")} has been `
    + `returned to the card.\n${await goodsOf(h, client, o)}`;
  const subject = `Order ${o.id} is refunded`;
  await toVisitor(h, { id: `refunded-${client}-${o.id}`, client,
    to: o.buyer.email ?? "", subject, en: text });
  await toClient(h, { id: `refunded-${client}-${o.id}-client`, client,
    subject, en: text });
}

/** Stripe did not answer for an order: the client hears once a day. */
export async function tellPayDown(h: ProdHost, client: string, o: Order) {
  await toClient(h, { client,
    id: `pay-down-${client}-${h.time.iso().slice(0, 10)}`,
    subject: "Your Stripe account did not answer",
    en: `Order ${o.id} was taken as pay on delivery: your Stripe account `
      + "did not open a payment page. Check the key on your settings "
      + "screen." });
}
