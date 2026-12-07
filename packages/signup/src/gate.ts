// Work that spends starts only when the period is paid, or the
// operator has marked it so. Work that costs nothing is not asked.
import type { Book } from "./book";
import { refuse, type R } from "./result";

export type GateCode = "no-period" | "unpaid" | "payment-failed";

/** May spending work for this client and month start? */
export function maySpend(book: Book, client: string, month: string):
R<{ by: "payment" | "operator" }, GateCode> {
  const p = [...book.periods.values()]
    .find((x) => x.client === client && x.month === month);
  if (!p) return refuse("no-period", "No order for this month.");
  if (p.state === "paid") {
    return { ok: true, by: p.markedBy ? "operator" : "payment" };
  }
  return refuse(p.state === "payment-failed" ? "payment-failed"
    : "unpaid", p.state === "payment-failed"
    ? "The payment did not go through. Spending work is held."
    : "The month is not paid yet. Spending work waits.");
}
