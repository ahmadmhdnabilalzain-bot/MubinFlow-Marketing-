// The money gate of the general action road (LEDGER 4gr, 4hn): an act
// that spends on a platform (a campaign created, switched on, changed
// or raised, or a post boosted) is done only for a client with a paid
// ads order, on the figure the client's own yes names, with every
// standing campaign and every boost of the period counted against it.
import type { MarketingStore } from "../ports";
import { marketingPaidOrder } from "./paid-order";
import { marketingFils } from "@payroll/engine/marketing";

export type AdsYesRefusal =
  { code: "no-client-budget-yes" | "over-client-budget" |
    "facts-unreadable"; message: string };

const no = (code: AdsYesRefusal["code"], message: string) =>
  ({ code, message });

type Period = { start: string; end: string };
const SPENT = ["leased", "awaiting-holder", "done"];

/** The boosts of the period, carried out or in hand. */
const boosts = (store: Pick<MarketingStore, "list">, client: string,
  p: Period, except?: string) => store.list(client, "action", (a) =>
  a.id !== except && a.payload.type === "boost" && SPENT.includes(a.state)
  && a.dueAt.slice(0, 10) >= p.start && a.dueAt.slice(0, 10) <= p.end);

/** Why `total` may not stand on the client's account, if it may not.
 * `except` is the campaign or boost the total belongs to, so it is not
 * counted twice. */
export async function marketingAdsYes(
  store: Pick<MarketingStore, "list">, client: string,
  total: string, except?: string): Promise<AdsYesRefusal | undefined> {
  const order = await marketingPaidOrder(store, client,
    { service: "paid-social" });
  if (order === null) {
    return no("facts-unreadable", "the orders cannot be read");
  }
  if (!order?.adYes) {
    return no("no-client-budget-yes",
      "the client has no paid ads order with their own budget yes");
  }
  const list = await store.list(client, "platform-campaign", (c) =>
    c.id !== except && (c.state === "active" || c.state === "paused"));
  const sent = await boosts(store, client, order.period, except);
  if (!list.ok || !sent.ok) {
    return no("facts-unreadable", "the campaigns and boosts cannot be read");
  }
  const sums = [total, ...list.records.map((r) => r.record.total),
    ...sent.records.map((r) => r.record.amount ?? "")]
    .map((t) => marketingFils(t));
  if (sums.some((f) => f === null)) {
    return no("over-client-budget", "an amount cannot be read");
  }
  const all = sums.reduce<number>((a, f) => a + Number(f), 0);
  return all > order.adYes.aed * 100 ? no("over-client-budget",
    `the client agreed AED ${order.adYes.aed}, this would pass it`)
    : undefined;
}
