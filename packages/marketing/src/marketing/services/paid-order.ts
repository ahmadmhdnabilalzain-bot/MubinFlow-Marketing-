// What a client has paid for is read here and nowhere else: the paid
// orders, by client, service and period. No approved plan stands for a
// payment.
import {
  marketingOrderPlanKey, type MarketingSignupOrder,
  type MarketingSignupService,
} from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";

type Of = { period?: string; service?: MarketingSignupService };

/** The paid orders that match, the last paid last; null when the store
 * cannot be read. A held, replaced or study order is not one. */
export async function marketingPaidOrders(
  store: Pick<MarketingStoreOps, "list">, client: string, of: Of = {}):
  Promise<MarketingSignupOrder[] | null> {
  const l = await store.list(client, "signup-order", (o) =>
    o.state === "paid" && o.replacedBy === undefined && o.tier !== "study"
    && (of.service === undefined || o.service === of.service)
    && (of.period === undefined || marketingOrderPlanKey(o) === of.period));
  return l.ok ? l.records.map((r) => r.record).sort((a, b) =>
    (a.paidAt ?? "").localeCompare(b.paidAt ?? "")) : null;
}

/** The last paid one; undefined when none is, null when unreadable. */
export async function marketingPaidOrder(
  store: Pick<MarketingStoreOps, "list">, client: string, of: Of = {}):
  Promise<MarketingSignupOrder | undefined | null> {
  const all = await marketingPaidOrders(store, client, of);
  return all === null ? null : all.at(-1);
}
