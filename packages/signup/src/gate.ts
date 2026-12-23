// Work that spends starts only when the period is paid, by the
// provider's verified event (LEDGER 4qx: no one marks an order paid).
// Work that costs nothing is not asked.
import { marketingPeriodKey } from "@payroll/contract";
import {
  marketingPeriodAt, type MarketingStore,
} from "@payroll/marketing/marketing";
import type { Book } from "./book";
import { refuse, type R } from "./result";

/** The tier name of the study fee's order. */
export const STUDY = "study";

export type GateCode = "no-order" | "unpaid" | "payment-failed";

/** The planned period (its key) has no order of its own, and this one
 * starts later within its days: the client moved the start at payment,
 * and what was filed under the plan is what they paid for. */
function movedFrom(o: { period: { start: string } }, key: string) {
  const [, start, days] = /^(\d{4}-\d\d-\d\d)-(\d+)d$/.exec(key) ?? [];
  if (!start) return false;
  const end = new Date(Date.parse(start) + Number(days) * 864e5)
    .toISOString().slice(0, 10);
  return o.period.start > start && o.period.start < end;
}

/** May spending work for this client and period (its key) start? */
export async function maySpend(book: Book, client: string,
  period: string): Promise<R<{ by: "payment" }, GateCode>> {
  const mine = (await book.orders(client)).filter((x) => x.tier !== STUDY);
  const p = mine.find((x) => marketingPeriodKey(x.period) === period)
    ?? mine.find((x) => x.state === "paid" && movedFrom(x, period));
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

/** May the study of a client start? With a fee set, only once the fee
 * is paid; with none, at once. */
export async function mayStudy(book: Book, client: string,
  fee: number | null): Promise<R<{ by: "no-fee" | "payment" },
  "unpaid" | "payment-failed">> {
  if (fee === null) return { ok: true, by: "no-fee" };
  const o = (await book.orders(client)).find((x) => x.tier === STUDY);
  if (o?.state === "paid") {
    return { ok: true, by: "payment" };
  }
  return refuse(o?.state === "payment-failed" ? "payment-failed"
    : "unpaid", "The study starts when its fee is paid.");
}
