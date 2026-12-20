// Field labels for the print forms, in both languages. They name
// fields; they make no claim about tax, law or any authority's rules.
// The Arabic is plain Modern Standard, listed in the manifest like the
// kit's own labels, marked for the attested-usage check.
import { LABELS } from "./labels";
import { marketingArabicOr } from "@payroll/contract";

export const FORM_LABELS = {
  quotation: { en: "Quotation", ar:
    marketingArabicOr("business-kit-forms-labels.k001", "Quotation") },
  invoice: { en: "Invoice", ar:
    marketingArabicOr("business-kit-forms-labels.k002", "Invoice") },
  certificate: { en: "Certificate", ar:
    marketingArabicOr("business-kit-forms-labels.k003", "Certificate") },
  number: { en: "Number", ar:
    marketingArabicOr("business-kit-forms-labels.k004", "Number") },
  date: { en: "Date", ar:
    marketingArabicOr("business-kit-forms-labels.k005", "Date") },
  validUntil: { en: "Valid until", ar:
    marketingArabicOr("business-kit-forms-labels.k006", "Valid until") },
  dueDate: { en: "Due date", ar:
    marketingArabicOr("business-kit-forms-labels.k007", "Due date") },
  billTo: { en: "To", ar:
    marketingArabicOr("business-kit-forms-labels.k008", "To") },
  description: { en: "Description", ar:
    marketingArabicOr("business-kit-forms-labels.k009", "Description") },
  qty: { en: "Qty", ar:
    marketingArabicOr("business-kit-forms-labels.k010", "Qty") },
  unitPrice: { en: "Unit price", ar:
    marketingArabicOr("business-kit-forms-labels.k011", "Unit price") },
  amount: { en: "Amount", ar:
    marketingArabicOr("business-kit-forms-labels.k012", "Amount") },
  subtotal: { en: "Subtotal", ar:
    marketingArabicOr("business-kit-forms-labels.k013", "Subtotal") },
  tax: { en: "Tax", ar:
    marketingArabicOr("business-kit-forms-labels.k014", "Tax") },
  total: { en: "Total", ar:
    marketingArabicOr("business-kit-forms-labels.k015", "Total") },
  notes: { en: "Notes", ar:
    marketingArabicOr("business-kit-forms-labels.k016", "Notes") },
  subject: { en: "Subject", ar:
    marketingArabicOr("business-kit-forms-labels.k017", "Subject") },
  presentedTo: { en: "Presented to", ar:
    marketingArabicOr("business-kit-forms-labels.k018", "Presented to") },
  reason: { en: "For", ar:
    marketingArabicOr("business-kit-forms-labels.k019", "For") },
  signed: { en: "Signature", ar:
    marketingArabicOr("business-kit-forms-labels.k020", "Signature") },
  trn: LABELS.trn, phone: LABELS.phone, email: LABELS.email,
  licence: LABELS.licence,
} as const;

export type FormLabel = keyof typeof FORM_LABELS;
