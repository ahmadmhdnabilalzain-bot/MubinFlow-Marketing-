// An invoice: a record with a number in sequence and the fields the
// compliance pack lists for an invoice (supplier name, address and
// contact, date, description, quantity and price in dirhams, the
// registration number if any). Nothing is added to the price and no
// tax line shows (LEDGER 4ru). It is a record the product keeps, not
// a claim that it meets any rule.
import { marketingClientLine } from "@payroll/contract";
import type { Book, Invoice, Order } from "./book";
import { fromFils } from "./money";
import { uaeDay } from "./period";

/** Who issues invoices; the operator supplies it. A placeholder is
 * marked so and shown so. */
export type Supplier = {
  issuer: string; tradeName: string; address: string; contact?: string;
  /** The trade licence, shown as "Licence number". */
  licence?: string;
  /** The trade name in Arabic, as licensed. */
  nameAr?: string;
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
    // the contract ties a number's year to the UAE's day of issue
    year: Number(uaeDay(new Date(i.at)).slice(0, 4)) });
  if (!number) return null;
  const have = await i.book.invoice(o.client, number);
  if (have) return have;
  const a = await i.book.account(o.client);
  const s = i.supplier;
  const inv: Invoice = { number, client: o.client, order: o.id,
    issuedOn: uaeDay(new Date(i.at)),
    supplier: { issuer: s.issuer, name: s.tradeName, address: s.address,
      placeholder: s.placeholder,
      ...(s.contact ? { contact: s.contact } : {}),
      ...(s.licence ? { licence: s.licence } : {}),
      ...(s.nameAr ? { nameAr: s.nameAr } : {}),
      ...(s.commercialRegistration
        ? { commercialRegistration: s.commercialRegistration } : {}),
      ...(s.taxNumber ? { taxNumber: s.taxNumber } : {}) },
    customer: { name: a?.business ?? o.client,
      ...(a ? { contact: a.email } : {}) },
    lines: o.lines, netFils: o.netFils,
    grossFils: o.grossFils, creditFils: o.creditFils,
    ...(o.creditFrom ? { creditFrom: o.creditFrom } : {}),
    currency: "AED",
    title: "Invoice" };
  await i.book.saveInvoice(inv);
  return inv;
}

/** A printed Arabic label: gated Arabic, or the English before that. */
const row = (id: string): string =>
  marketingClientLine(`invoice.${id}`).ar;

/** One printed row of an invoice, in English and in Arabic. */
export type Row = { en: string; ar: string; value?: string;
  /** The English text takes the room of the value column too. */
  wide?: boolean };

/** The rows of an invoice for the PDF: a label in each language and a
 * value that is the same in both (digits, names, codes). */
export function invoiceRows(v: Invoice): Row[] {
  const s = v.supplier;
  const rows: Row[] = [
    { en: v.title, ar: row("invoice") },
    { en: "Number", ar: row("number"), value: v.number },
    { en: "Date", ar: row("date"), value: v.issuedOn },
    { en: "From", ar: row("from"), value: s.name },
    ...(s.nameAr ? [{ en: "Trade name (Arabic)", ar: row("trade-name-arabic"),
      value: s.nameAr }] : []),
    ...(s.address ? [{ en: "Address", ar: row("address"),
      value: s.address }] : []),
    ...(s.contact ? [{ en: "Contact", ar: row("contact"),
      value: s.contact }] : []),
    ...(s.licence ? [{ en: "Licence number", ar: row("licence-number"),
      value: s.licence }] : []),
    ...(s.commercialRegistration ? [{ en: "Registration number",
      ar: row("registration-number"), value: s.commercialRegistration }] : []),
    { en: "To", ar: row("to"), value: v.customer.name }];
  for (const l of v.lines) {
    rows.push({ en: l.description, ar: lineAr(l.kind),
      value: `${l.quantity} x ${fromFils(l.unitFils)} = `
        + fromFils(l.netFils) });
  }
  // LEDGER 4ru: no VAT line, rate or wording on an invoice
  rows.push({ en: "Total (AED)", ar: row("total-aed"),
    value: fromFils(v.grossFils) });
  if (v.creditFils > 0) {
    rows.push({ en: "Credit for the study fee paid (AED)",
      ar: row("credit-for-the-study-fee-paid"),
      value: fromFils(v.creditFils) },
    { en: "Amount due (AED)", ar: row("amount-due-aed"),
      value: fromFils(v.grossFils - v.creditFils) });
  }
  // the placeholder flag is a record; it prints no line (LEDGER 4vk)
  return rows;
}

const lineAr = (k: string) => k === "content" ? row("line-content")
  : k === "boosting" ? row("line-boosting") : row("line-service");
