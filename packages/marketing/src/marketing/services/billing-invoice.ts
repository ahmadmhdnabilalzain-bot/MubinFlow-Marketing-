// An invoice for a gross sum: the amounts from the engine, the number
// issued by the Store (one for each charge, across all clients) and
// shown in the contract's form.
import type {
  MarketingInvoice, MarketingOperatorSettings,
} from "@payroll/contract";
import { marketingInvoiceNumberShown } from "@payroll/contract";
import { marketingInvoiceSplit } from "@payroll/engine/marketing";

/** The invoice of a charge, with the number the Store issued for it. */
export function marketingInvoiceFor(input: {
  issued: { issuer: string; year: number; number: number };
  gross: string; date: string; tax: MarketingOperatorSettings["tax"];
}): MarketingInvoice | null {
  const split = marketingInvoiceSplit({ gross: input.gross,
    ...(input.tax.status === "registered"
      ? { tax: { rate: input.tax.rate } } : {}) });
  if (!split.ok) return null;
  return { number: marketingInvoiceNumberShown(input.issued),
    issuedOn: input.date, net: split.net, gross: split.gross,
    ...(split.tax && input.tax.status === "registered"
      ? { tax: { number: input.tax.number, rate: input.tax.rate,
        amount: split.tax.amount } } : {}) };
}
