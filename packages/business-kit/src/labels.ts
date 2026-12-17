// Fixed labels in both languages. The Arabic here is plain Modern
// Standard, one word or short phrase each. Every Arabic line that a
// file carries is listed in the manifest as `arabicLines`, marked for
// the attested-usage check (4cx): nobody tells a client a native
// speaker checked it.
import type { Lang } from "./types";

export const LABELS = {
  profile: { en: "Company profile", ar: "ملف الشركة" },
  about: { en: "About us", ar: "من نحن" },
  services: { en: "Our services", ar: "خدماتنا" },
  team: { en: "Our team", ar: "فريقنا" },
  contact: { en: "Contact", ar: "تواصل معنا" },
  credentials: { en: "Certificates and memberships",
    ar: "الشهادات والعضويات" },
  licence: { en: "Licence", ar: "الرخصة" },
  trn: { en: "Tax registration number", ar: "رقم التسجيل الضريبي" },
  phone: { en: "Phone", ar: "الهاتف" },
  whatsapp: { en: "WhatsApp", ar: "واتساب" },
  email: { en: "Email", ar: "البريد الإلكتروني" },
  web: { en: "Website", ar: "الموقع الإلكتروني" },
  address: { en: "Address", ar: "العنوان" },
  hours: { en: "Opening hours", ar: "ساعات العمل" },
  saveContact: { en: "Save contact", ar: "حفظ جهة الاتصال" },
  scanToSave: { en: "Scan to save", ar: "امسح للحفظ" },
  share: { en: "Share", ar: "مشاركة" },
  map: { en: "Map", ar: "الخريطة" },
  quote: { en: "Request a quote", ar: "اطلب عرض سعر" },
  book: { en: "Book an appointment", ar: "احجز موعداً" },
  menu: { en: "See the menu", ar: "تصفّح القائمة" },
  consult: { en: "Book a consultation", ar: "احجز استشارة" },
  ourServices: { en: "What we do", ar: "ما نقدمه" },
  ourWork: { en: "Our work", ar: "أعمالنا" },
  viaMail: { en: "By email", ar: "عبر البريد" },
  viaWeb: { en: "Online", ar: "عبر الموقع" },
  viaWhatsApp: { en: "On WhatsApp", ar: "عبر واتساب" },
  viaPhone: { en: "By phone", ar: "عبر الهاتف" },
  mailAct: { en: "Email", ar: "البريد" },
  webAct: { en: "Website", ar: "الموقع" },
} as const;

export type LabelId = keyof typeof LABELS;
export const label = (id: LabelId, lang: Lang): string => LABELS[id][lang];

export type ArabicLine = { text: string; source: "label" | "client";
  check: "attested-usage-pending" };

const ARABIC = /[؀-ۿ]/;

/** Arabic lines in a list of strings, marked for the check. */
export function arabicLines(lines: string[],
  source: ArabicLine["source"]): ArabicLine[] {
  const seen = new Set<string>();
  const out: ArabicLine[] = [];
  for (const t of lines) {
    if (!ARABIC.test(t) || seen.has(t)) continue;
    seen.add(t);
    out.push({ text: t, source, check: "attested-usage-pending" });
  }
  return out;
}
