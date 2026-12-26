// Made work is shown to nobody while its order waits for payment
// (LEDGER 5dw). One check, the order screens' own: payments are on, the
// order exists and no payment is on it.
import type { MarketingStore } from "@payroll/marketing/marketing";
import { ordersOfPost } from "@payroll/marketing-host-prod/publish-gate";
import { paymentsOn } from "./flags";
import { orderOfJob } from "./data/mine-concepts";
import type { Seat } from "./seat";

export const awaitsPayment = (o: { paidAt?: string | undefined }
  | undefined) => paymentsOn() && o !== undefined && !o.paidAt;

export async function orderHeld(store: MarketingStore, client: string,
  order: string): Promise<boolean> {
  const g = await store.get(client, "signup-order", order);
  return g.ok && awaitsPayment(g.record);
}

/** A website job, or an order's own id used as its job number. */
export async function jobHeld(seat: Seat, store: MarketingStore,
  client: string, job: string): Promise<boolean> {
  if (!paymentsOn()) return false;
  const order = await orderOfJob(seat, client, job);
  return orderHeld(store, client, order ?? job);
}

/** The website's documents: held while every website order waits. */
export async function websiteHeld(store: MarketingStore, client: string):
Promise<boolean> {
  if (!paymentsOn()) return false;
  const l = await store.list(client, "signup-order", (o) =>
    o.service === "website"
    || !!o.orderedServices?.includes("website" as never));
  return l.ok && l.records.length > 0
    && l.records.every((o) => awaitsPayment(o.record));
}

/** A post: held while every order it belongs to waits. */
export async function postHeld(store: MarketingStore, client: string,
  post: Parameters<typeof ordersOfPost>[2]): Promise<boolean> {
  if (!paymentsOn()) return false;
  const orders = await ordersOfPost(store, client, post);
  const held = await Promise.all(orders.map((o) =>
    orderHeld(store, client, o)));
  return held.length > 0 && held.every(Boolean);
}

/** Work with no order of its own: held while the client has orders and
 * not one of them is paid. */
export async function clientHeld(store: MarketingStore, client: string):
Promise<boolean> {
  if (!paymentsOn()) return false;
  const l = await store.list(client, "signup-order", () => true);
  return l.ok && l.records.length > 0
    && l.records.every((o) => awaitsPayment(o.record));
}

/** A kept file our posts carry: held while every post carrying it is.
 * The client's own uploads never are. */
export async function fileHeld(store: MarketingStore, client: string,
  ref: string): Promise<boolean> {
  if (!paymentsOn()) return false;
  const intake = await store.get(client, "intake", client);
  if (intake.ok && intake.record.files.some((f) => f.ref === ref)) {
    return false;
  }
  const posts = await store.list(client, "post", (p) =>
    p.media.includes(ref));
  if (!posts.ok || posts.records.length === 0) return false;
  const held = await Promise.all(posts.records.map((p) =>
    postHeld(store, client, p.record)));
  return held.every(Boolean);
}
