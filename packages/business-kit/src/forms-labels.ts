// Field labels for the print forms, in both languages. They name
// fields; they make no claim about tax, law or any authority's rules.
// The Arabic is plain Modern Standard, listed in the manifest like the
// kit's own labels, marked for the attested-usage check.
import { LABELS } from "./labels";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/business-kit-forms-labels.json";
const arIn = marketingArabicIn("business-kit-forms-labels", arGroup);

export const FORM_LABELS = {
  quotation: { en: "Quotation", ar: arIn("k001", "Quotation") },
  invoice: { en: "Invoice", ar: arIn("k002", "Invoice") },
  certificate: { en: "Certificate", ar: arIn("k003", "Certificate") },
  number: { en: "Number", ar: arIn("k004", "Number") },
  date: { en: "Date", ar: arIn("k005", "Date") },
  validUntil: { en: "Valid until", ar: arIn("k006", "Valid until") },
  dueDate: { en: "Due date", ar: arIn("k007", "Due date") },
  billTo: { en: "To", ar: arIn("k008", "To") },
  description: { en: "Description", ar: arIn("k009", "Description") },
  qty: { en: "Qty", ar: arIn("k010", "Qty") },
  unitPrice: { en: "Unit price", ar: arIn("k011", "Unit price") },
  amount: { en: "Amount", ar: arIn("k012", "Amount") },
  subtotal: { en: "Subtotal", ar: arIn("k013", "Subtotal") },
  tax: { en: "Tax", ar: arIn("k014", "Tax") },
  total: { en: "Total", ar: arIn("k015", "Total") },
  notes: { en: "Notes", ar: arIn("k016", "Notes") },
  subject: { en: "Subject", ar: arIn("k017", "Subject") },
  presentedTo: { en: "Presented to", ar: arIn("k018", "Presented to") },
  reason: { en: "For", ar: arIn("k019", "For") },
  signed: { en: "Signature", ar: arIn("k020", "Signature") },
  trn: LABELS.trn, phone: LABELS.phone, email: LABELS.email,
  licence: LABELS.licence,
} as const;

export type FormLabel = keyof typeof FORM_LABELS;
