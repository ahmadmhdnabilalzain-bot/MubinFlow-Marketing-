// The operator's margin by order (LEDGER 4lt): each order's price, its
// costs by kind, the margin and per cent; a cost with no order is
// shown as unassigned. Only the operator reads it.
import {
  marketingOrderCostsOf, marketingOrderMargins,
  type MarketingOrderMargins,
} from "@payroll/engine/marketing";
import { kit } from "../host";
import type { HostKit } from "../kit";
import type { Seat } from "../seat";
import { no, yes, type Result } from "./common";

type Ok = Extract<MarketingOrderMargins, { ok: true }>;
export type OrderMarginView = Ok & {
  /** The payment state of each order, by id. */
  states: Record<string, string>;
};
/** What the screen asks of the sign-up world: the orders of a client
 * and money as text. */
export type OrderBook = {
  clientIds(): Promise<string[]>;
  orders(client: string): Promise<{ id: string; client: string;
    netFils: number; state: string }[]>;
};

/** The screen's facts, from a host's kit and the book of orders. */
export async function orderMarginsOf(k: HostKit, book: OrderBook,
  fromFils: (f: number) => string): Promise<Result<OrderMarginView>> {
  const ids = await book.clientIds();
  const orders = (await Promise.all(ids.map((c) => book.orders(c)))).flat();
  const costs = [];
  for (const c of ids) {
    const l = await k.ports.store.list(c, "cost-entry");
    if (!l.ok) return no(l.code, l.message);
    costs.push(...marketingOrderCostsOf(l.records.map((r) => r.record)));
  }
  const r = marketingOrderMargins({ costs,
    sales: orders.map((o) => ({ order: o.id, client: o.client,
      price: fromFils(o.netFils) })) });
  if (!r.ok) return no(r.code, r.message);
  return yes({ ...r, states: Object.fromEntries(
    orders.map((o) => [o.id, o.state])) });
}

/** The margin screen. Operator only. */
export async function orderMarginsView(seat: Seat, book: OrderBook,
  fromFils: (f: number) => string): Promise<Result<OrderMarginView>> {
  if (seat.reader !== "operator") {
    return no("wrong-role", "Only the operator reads the margins.");
  }
  return orderMarginsOf(await kit(), book, fromFils);
}
