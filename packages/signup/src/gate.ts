// Work that spends starts only when the month is paid, or the
// operator has marked it so. Work that costs nothing is not asked.
import type { Book } from "./book";
import { refuse, type R } from "./result";

export type GateCode = "no-order" | "unpaid" | "payment-failed";

/** May spending work for this client and month start? */
export async function maySpend(book: Book, client: string,
  month: string): Promise<R<{ by: "payment" | "operator" }, GateCode>> {
  const p = (await book.orders(client)).find((x) => x.month === month);
  if (!p) return refuse("no-order", "No order for this month.");
  if (p.state === "paid") {
    return { ok: true, by: p.markedBy ? "operator" : "payment" };
  }
  return refuse(p.state === "payment-failed" ? "payment-failed"
    : "unpaid", p.state === "payment-failed"
    ? "The payment did not go through. Spending work is held."
    : "The month is not paid yet. Spending work waits.");
}
