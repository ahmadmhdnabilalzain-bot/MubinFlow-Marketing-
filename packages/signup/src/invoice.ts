// An invoice: a record with a number in sequence and the fields the
// compliance pack lists for an invoice (supplier name, address and
// contact, date, description, quantity and price in dirhams, the
// registration and tax numbers if any), with the tax split out. It is
// a record the product keeps, not a claim that it meets any rule.
import type { Book, Period } from "./book";
import { fromFils, type Fils } from "./money";

/** Who issues invoices; the operator supplies it. A placeholder is
 * marked so and shown so. */
export type Supplier = {
  issuer: string; tradeName: string; address: string; contact: string;
  commercialRegistration?: string; taxNumber?: string;
  placeholder: boolean;
};

export type InvoiceLine = { description: string; quantity: number;
  unit: Fils; net: Fils };

export type Invoice = {
  number: string; issuedOn: string; period: string; client: string;
  supplier: Supplier;
  customer: { name: string; email: string; taxNumber?: string };
  lines: InvoiceLine[]; net: Fils;
  vat: { rateBp: number; amount: Fils }; gross: Fils;
  currency: "AED";
  /** "Tax invoice" only where the supplier holds a tax number. */
  title: "Tax invoice" | "Invoice";
};

/** `INV-<issuer>-<year>-<5 digits>`. */
export const numberShown = (issuer: string, year: number, n: number) =>
  `INV-${issuer}-${year}-${String(n).padStart(5, "0")}`;

/** The invoice of a paid period; one for a period, however often it
 * is asked for. */
export function issueInvoice(i: {
  book: Book; supplier: Supplier; period: Period; at: string;
}): Invoice {
  const have = i.period.invoice && i.book.invoices.get(i.period.invoice);
  if (have) return have;
  const c = i.book.clients.get(i.period.client);
  const year = Number(i.at.slice(0, 4));
  const n = i.book.nextNumber(i.supplier.issuer, year);
  const o = i.period.order;
  const inv: Invoice = {
    number: numberShown(i.supplier.issuer, year, n),
    issuedOn: i.at.slice(0, 10), period: i.period.id,
    client: i.period.client, supplier: i.supplier,
    customer: { name: c?.business ?? i.period.client,
      email: c?.email ?? "" },
    lines: o.lines.map((l) => ({ description: l.description,
      quantity: l.quantity, unit: l.unit, net: l.net })),
    net: o.net, vat: o.vat, gross: o.gross, currency: "AED",
    title: i.supplier.taxNumber ? "Tax invoice" : "Invoice",
  };
  i.book.invoices.set(inv.number, inv);
  i.period.invoice = inv.number;
  return inv;
}

/** The plain lines of an invoice, in the order a page or a PDF shows
 * them. */
export function invoiceText(v: Invoice): string[] {
  const s = v.supplier;
  const head = [v.title, `Number: ${v.number}`, `Date: ${v.issuedOn}`,
    `From: ${s.tradeName}`, s.address, `Contact: ${s.contact}`,
    ...(s.commercialRegistration
      ? [`Registration number: ${s.commercialRegistration}`] : []),
    ...(s.taxNumber ? [`Tax number: ${s.taxNumber}`] : []),
    `To: ${v.customer.name}`, ""];
  const body = v.lines.map((l) => `${l.description}  x${l.quantity}  `
    + `${fromFils(l.unit)} each  ${fromFils(l.net)}`);
  return [...head, ...body, "", `Net: AED ${fromFils(v.net)}`,
    `VAT ${v.vat.rateBp / 100}%: AED ${fromFils(v.vat.amount)}`,
    `Total: AED ${fromFils(v.gross)}`,
    ...(s.placeholder ? ["", "Supplier details are placeholders."] : [])];
}
