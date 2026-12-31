// The client's own money pages: the plan's priced lines, orders and
// invoices. The seat's own client only; the Identity port decides.
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { seatFor, yes, type Result } from "./common";
import type { InvoiceView, OrderView } from "../money";

export type { InvoiceView, OrderView, PricedLine }
  from "../money";

type Money = typeof import("../money");
const money = () => loadServer<Money>("money.ts");

/** The orders and invoices of the seat's own client. */
export async function moneyOf(seat: Seat, client: string):
Promise<Result<{ orders: OrderView[]; invoices: InvoiceView[] }>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  return yes(await (await money()).moneyOf(s.value, client));
}
