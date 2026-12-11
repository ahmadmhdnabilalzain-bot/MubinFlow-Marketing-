// Field labels for the print forms, in both languages. They name
// fields; they make no claim about tax, law or any authority's rules.
// The Arabic is plain Modern Standard, listed in the manifest like the
// kit's own labels, marked for the attested-usage check.
import { LABELS } from "./labels";

export const FORM_LABELS = {
  quotation: { en: "Quotation", ar: "عرض سعر" },
  invoice: { en: "Invoice", ar: "فاتورة" },
  certificate: { en: "Certificate", ar: "شهادة" },
  number: { en: "Number", ar: "الرقم" },
  date: { en: "Date", ar: "التاريخ" },
  validUntil: { en: "Valid until", ar: "صالح حتى" },
  dueDate: { en: "Due date", ar: "تاريخ الاستحقاق" },
  billTo: { en: "To", ar: "إلى" },
  description: { en: "Description", ar: "الوصف" },
  qty: { en: "Qty", ar: "الكمية" },
  unitPrice: { en: "Unit price", ar: "سعر الوحدة" },
  amount: { en: "Amount", ar: "المبلغ" },
  subtotal: { en: "Subtotal", ar: "المجموع الفرعي" },
  tax: { en: "Tax", ar: "الضريبة" },
  total: { en: "Total", ar: "الإجمالي" },
  notes: { en: "Notes", ar: "ملاحظات" },
  subject: { en: "Subject", ar: "الموضوع" },
  presentedTo: { en: "Presented to", ar: "تقدم إلى" },
  reason: { en: "For", ar: "عن" },
  signed: { en: "Signature", ar: "التوقيع" },
  trn: LABELS.trn, phone: LABELS.phone, email: LABELS.email,
  licence: LABELS.licence,
} as const;

export type FormLabel = keyof typeof FORM_LABELS;
