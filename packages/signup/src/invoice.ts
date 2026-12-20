// An invoice: a record with a number in sequence and the fields the
// compliance pack lists for an invoice (supplier name, address and
// contact, date, description, quantity and price in dirhams, the
// registration and tax numbers if any). The agency charges no VAT,
// so none shows; with a rate set, VAT is a line of its own. It is
// a record the product keeps, not a claim that it meets any rule.
import type { Book, Invoice, Order } from "./book";
import { fromFils } from "./money";
import { marketingArabicOr } from "@payroll/contract";

/** Who issues invoices; the operator supplies it. A placeholder is
 * marked so and shown so. */
export type Supplier = {
  issuer: string; tradeName: string; address: string; contact: string;
  commercialRegistration?: string; taxNumber?: string;
  placeholder: boolean;
};

/** The invoice of a paid order; one for an order, however often it is
 * asked for. Null when the number could not be issued (try again). */
export async function ensureInvoice(i: {
  book: Book; supplier: Supplier; order: Order; at: string;
}): Promise<Invoice | null> {
  const o = i.order;
  if (o.state !== "paid") return null;
  const number = await i.book.invoiceNumber({ client: o.client,
    order: o.id, issuer: i.supplier.issuer,
    year: Number(i.at.slice(0, 4)) });
  if (!number) return null;
  const have = await i.book.invoice(o.client, number);
  if (have) return have;
  const a = await i.book.account(o.client);
  const s = i.supplier;
  const inv: Invoice = { number, client: o.client, order: o.id,
    issuedOn: i.at.slice(0, 10),
    supplier: { issuer: s.issuer, name: s.tradeName, address: s.address,
      contact: s.contact, placeholder: s.placeholder,
      ...(s.commercialRegistration
        ? { commercialRegistration: s.commercialRegistration } : {}),
      ...(s.taxNumber ? { taxNumber: s.taxNumber } : {}) },
    customer: { name: a?.business ?? o.client,
      ...(a ? { contact: a.email } : {}) },
    lines: o.lines, netFils: o.netFils, vat: o.vat,
    grossFils: o.grossFils, creditFils: o.creditFils,
    ...(o.creditFrom ? { creditFrom: o.creditFrom } : {}),
    currency: "AED",
    title: s.taxNumber && o.vat.rateBp > 0
      ? "Tax invoice" : "Invoice" };
  await i.book.saveInvoice(inv);
  return inv;
}

/** One printed row of an invoice, in English and in Arabic. */
export type Row = { en: string; ar: string; value?: string;
  /** The English text takes the room of the value column too. */
  wide?: boolean };

/** The rows of an invoice for the PDF: a label in each language and a
 * value that is the same in both (digits, names, codes). */
export function invoiceRows(v: Invoice): Row[] {
  const s = v.supplier;
  const rows: Row[] = [
    { en: v.title, ar: v.title === "Tax invoice" ? "فاتورة ضريبية"
      : "فاتورة" },
    { en: "Number", ar: marketingArabicOr("signup-invoice.k001", "Number"),
      value: v.number },
    { en: "Date", ar: marketingArabicOr("signup-invoice.k002", "Date"),
      value: v.issuedOn },
    { en: "From", ar: marketingArabicOr("signup-invoice.k003", "From"),
      value: s.name },
    ...(s.address ? [{ en: "Address", ar:
      marketingArabicOr("signup-invoice.k004", "Address"),
      value: s.address }] : []),
    ...(s.contact ? [{ en: "Contact", ar:
      marketingArabicOr("signup-invoice.k005", "Contact"),
      value: s.contact }] : []),
    ...(s.commercialRegistration ? [{ en: "Registration number",
      ar: marketingArabicOr("signup-invoice.k006", "Registration number"),
        value: s.commercialRegistration }] : []),
    ...(s.taxNumber ? [{ en: "Tax number", ar:
      marketingArabicOr("signup-invoice.k007", "Tax number"),
      value: s.taxNumber }] : []),
    { en: "To", ar: marketingArabicOr("signup-invoice.k008", "To"),
      value: v.customer.name }];
  for (const l of v.lines) {
    rows.push({ en: l.description, ar: lineAr(l.kind),
      value: `${l.quantity} x ${fromFils(l.unitFils)} = `
        + fromFils(l.netFils) });
  }
  if (v.vat.rateBp > 0) {
    rows.push({ en: "Net (AED)", ar:
      marketingArabicOr("signup-invoice.k009", "Net (AED)"),
      value: fromFils(v.netFils) },
    { en: `VAT ${v.vat.rateBp / 100}% (AED)`,
      ar:
        marketingArabicOr("signup-invoice.k010",
          `VAT ${v.vat.rateBp / 100}% (AED)`),
      value: fromFils(v.vat.amountFils) });
  }
  rows.push({ en: "Total (AED)", ar:
    marketingArabicOr("signup-invoice.k011", "Total (AED)"),
    value: fromFils(v.grossFils) });
  if (v.creditFils > 0) {
    rows.push({ en: "Credit for the study fee paid (AED)",
      ar:
        marketingArabicOr("signup-invoice.k012",
          "Credit for the study fee paid (AED)"),
      value: fromFils(v.creditFils) },
    { en: "Amount due (AED)", ar:
      marketingArabicOr("signup-invoice.k013", "Amount due (AED)"),
      value: fromFils(v.grossFils - v.creditFils) });
  }
  if (s.placeholder) rows.push({ en: "Supplier details are placeholders.",
    ar:
      marketingArabicOr("signup-invoice.k014",
        "Supplier details are placeholders.") });
  return rows;
}

const lineAr = (k: string) => k === "content" ? "محتوى"
  : k === "boosting" ? "ترويج" : "خدمة";
