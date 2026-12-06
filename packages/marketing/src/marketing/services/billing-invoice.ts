// An invoice for a gross sum: the amounts from the engine, the number
// the next in a running sequence for the year.
import type {
  MarketingInvoice, MarketingOperatorSettings,
} from "@payroll/contract";
import { marketingInvoiceNumberShown } from "@payroll/contract";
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

// ports: missing. One call is needed: issue the next number for an
// issuer and year, once per charge, as a unique Store key. Until it is
// there the next number is read from those issued (all clients before
// the transaction, the client's own inside it): two clients charged at
// the same instant could still take the same one.
/** The invoice of a charge, numbered in the contract's shown form. */
export function marketingInvoiceFor(input: {
  numbers: readonly string[]; issuer: string; gross: string; date: string;
  tax: MarketingOperatorSettings["tax"];
}): MarketingInvoice | null {
  const split = marketingInvoiceSplit({ gross: input.gross,
    ...(input.tax.status === "registered"
      ? { tax: { rate: input.tax.rate } } : {}) });
  if (!split.ok) return null;
  const year = Number(input.date.slice(0, 4));
  const number = marketingNextInvoiceSeq({ shown: input.numbers,
    issuer: input.issuer, year });
  return { number: marketingInvoiceNumberShown({ issuer: input.issuer,
    year, number }), issuedOn: input.date, net: split.net, gross: split.gross,
    ...(split.tax && input.tax.status === "registered"
      ? { tax: { number: input.tax.number, rate: input.tax.rate,
        amount: split.tax.amount } } : {}) };
}
