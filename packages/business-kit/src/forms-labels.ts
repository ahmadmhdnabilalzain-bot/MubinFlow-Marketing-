// Field labels for the print forms, in both languages. They name
// fields; they make no claim about tax, law or any authority's rules.
// The Arabic is plain Modern Standard, listed in the manifest like the
// kit's own labels, marked for the attested-usage check.
import { L, LABELS } from "./labels";

export const FORM_LABELS = {
  quotation: L("quotation"),
  invoice: L("invoice"),
  certificate: L("certificate"),
  number: L("number"),
  date: L("date"),
  validUntil: L("validUntil"),
  dueDate: L("dueDate"),
  billTo: L("billTo"),
  description: L("description"),
  qty: L("qty"),
  unitPrice: L("unitPrice"),
  amount: L("amount"),
  subtotal: L("subtotal"),
  tax: L("tax"),
  total: L("total"),
  notes: L("notes"),
  subject: L("subject"),
  presentedTo: L("presentedTo"),
  reason: L("reason"),
  signed: L("signed"),
  trn: LABELS.trn, phone: LABELS.phone, email: LABELS.email,
  licence: LABELS.licence,
} as const;

export type FormLabel = keyof typeof FORM_LABELS;
