// An invoice for a gross sum: the amounts from the engine, the number
// the next in a running sequence for the year.
import type {
  MarketingInvoice, MarketingOperatorSettings,
} from "@payroll/contract";
import {
  marketingInvoiceSplit, marketingNextInvoiceSeq,
} from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";

/** Every invoice number the operator has issued, in all clients. Read
 * before a transaction opens: a step may not call the outer store. */
export async function marketingIssuedNumbers(
  store: Pick<MarketingStore, "list" | "operatorViewClientIds">,
): Promise<string[]> {
  const all = await store.operatorViewClientIds();
  const out: string[] = [];
  for (const c of all.ok ? all.clients : []) {
    const l = await store.list(c, "charge");
    for (const x of l.ok ? l.records : []) {
      if (x.record.invoice) out.push(x.record.invoice.number);
    }
  }
  return out;
}

/** The invoice of a charge. `numbers` are those already issued, as
 * read by the caller (those of its own client again, inside the
 * transaction, so two charges of one client never share one). */
export function marketingInvoiceFor(input: {
  numbers: readonly string[]; gross: string; date: string;
  tax: MarketingOperatorSettings["tax"];
}): MarketingInvoice | null {
  const split = marketingInvoiceSplit({ gross: input.gross,
    ...(input.tax.status === "registered"
      ? { tax: { rate: input.tax.rate } } : {}) });
  if (!split.ok) return null;
  const year = input.date.slice(0, 4);
  const seq = marketingNextInvoiceSeq({ numbers: input.numbers, year });
  return { number: `INV-${year}-${String(seq).padStart(4, "0")}`,
    issuedOn: input.date, net: split.net, gross: split.gross,
    ...(split.tax && input.tax.status === "registered"
      ? { tax: { number: input.tax.number, rate: input.tax.rate,
        amount: split.tax.amount } } : {}) };
}
