// An invoice for a gross sum, from the engine's split.
import type {
  MarketingInvoice, MarketingOperatorSettings,
} from "@payroll/contract";
import { marketingInvoiceSplit } from "@payroll/engine/marketing";
import { marketingKeyedId } from "./common";

/** The invoice of a charge: its number comes from the charge's own id,
 * so two charges never share one, and the amounts from the engine. */
export function marketingInvoiceFor(input: {
  chargeId: string; gross: string; date: string;
  tax: MarketingOperatorSettings["tax"];
}): MarketingInvoice | null {
  const split = marketingInvoiceSplit({ gross: input.gross,
    ...(input.tax.status === "registered"
      ? { tax: { rate: input.tax.rate } } : {}) });
  if (!split.ok) return null;
  const number = `INV-${input.date.slice(0, 4)}-`
    + marketingKeyedId(input.chargeId, "invoice").slice(0, 8)
      .toUpperCase();
  return { number, issuedOn: input.date, net: split.net,
    gross: split.gross,
    ...(split.tax && input.tax.status === "registered"
      ? { tax: { number: input.tax.number, rate: input.tax.rate,
        amount: split.tax.amount } } : {}) };
}
