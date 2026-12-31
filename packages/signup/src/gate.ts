// Work that spends starts only when the period is paid, by the
// provider's verified event (LEDGER 4qx: no one marks an order paid).
// Work that costs nothing is not asked.
import { marketingOrderPlanKey } from "@payroll/contract";
import {
  marketingPeriodAt, type MarketingStore,
} from "@payroll/marketing/marketing";
import type { Book } from "./book";
import { refuse, type R } from "./result";

export type GateCode = "no-order" | "unpaid" | "payment-failed";

/** May spending work for this client and period (its key) start? */
export async function maySpend(book: Book, client: string,
  period: string): Promise<R<{ by: "payment" }, GateCode>> {
  const mine = (await book.orders(client)).filter((x) =>
    marketingOrderPlanKey(x) === period);
  const p = mine.find((x) => x.state === "paid") ?? mine[0];
  if (!p) return refuse("no-order", "No order for this period.");
  if (p.state === "paid") {
    return { ok: true, by: "payment" };
  }
  return refuse(p.state === "payment-failed" ? "payment-failed"
    : "unpaid", p.state === "payment-failed"
    ? "The payment did not go through. Spending work is held."
    : "The period is not paid yet. Spending work waits.");
}

/** May spending work for this client start on this day? The period is
 * the one of the client's plan, budget or order that holds the day;
 * with none, there is no order for it. */
export async function maySpendOn(book: Book,
  store: Pick<MarketingStore, "list">, client: string, day: string):
  Promise<R<{ by: "payment" }, GateCode>> {
  const period = await marketingPeriodAt(store, client, day);
  return period === null ? refuse("no-order", "No order for this period.")
    : maySpend(book, client, period);
}
