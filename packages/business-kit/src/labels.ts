// Fixed labels in both languages. The Arabic here is plain Modern
// Standard, one word or short phrase each. Every Arabic line that a
// file carries is listed in the manifest as `arabicLines`, marked for
// the attested-usage check (4cx): nobody tells a client a native
// speaker checked it.
import type { Lang } from "./types";
import { marketingArabicOr } from "@payroll/contract";

export const LABELS = {
  profile: { en: "Company profile", ar:
    marketingArabicOr("business-kit-labels.k001", "Company profile") },
  about: { en: "About us", ar:
    marketingArabicOr("business-kit-labels.k002", "About us") },
  services: { en: "Our services", ar:
    marketingArabicOr("business-kit-labels.k003", "Our services") },
  team: { en: "Our team", ar:
    marketingArabicOr("business-kit-labels.k004", "Our team") },
  contact: { en: "Contact", ar:
    marketingArabicOr("business-kit-labels.k005", "Contact") },
  credentials: { en: "Certificates and memberships",
    ar:
      marketingArabicOr("business-kit-labels.k006",
        "Certificates and memberships") },
  licence: { en: "Licence", ar:
    marketingArabicOr("business-kit-labels.k007", "Licence") },
  trn: { en: "Tax registration number", ar:
    marketingArabicOr("business-kit-labels.k008", "Tax registration number") },
  phone: { en: "Phone", ar:
    marketingArabicOr("business-kit-labels.k009", "Phone") },
  whatsapp: { en: "WhatsApp", ar:
    marketingArabicOr("business-kit-labels.k010", "WhatsApp") },
  email: { en: "Email", ar:
    marketingArabicOr("business-kit-labels.k011", "Email") },
  web: { en: "Website", ar:
    marketingArabicOr("business-kit-labels.k012", "Website") },
  address: { en: "Address", ar:
    marketingArabicOr("business-kit-labels.k013", "Address") },
  hours: { en: "Opening hours", ar:
    marketingArabicOr("business-kit-labels.k014", "Opening hours") },
  saveContact: { en: "Save contact", ar:
    marketingArabicOr("business-kit-labels.k015", "Save contact") },
  scanToSave: { en: "Scan to save", ar:
    marketingArabicOr("business-kit-labels.k016", "Scan to save") },
  share: { en: "Share", ar:
    marketingArabicOr("business-kit-labels.k017", "Share") },
  map: { en: "Map", ar: marketingArabicOr("business-kit-labels.k018", "Map") },
  quote: { en: "Request a quote", ar:
    marketingArabicOr("business-kit-labels.k019", "Request a quote") },
  book: { en: "Book an appointment", ar:
    marketingArabicOr("business-kit-labels.k020", "Book an appointment") },
  menu: { en: "See the menu", ar:
    marketingArabicOr("business-kit-labels.k021", "See the menu") },
  consult: { en: "Book a consultation", ar:
    marketingArabicOr("business-kit-labels.k022", "Book a consultation") },
  ourServices: { en: "What we do", ar:
    marketingArabicOr("business-kit-labels.k023", "What we do") },
  ourWork: { en: "Our work", ar:
    marketingArabicOr("business-kit-labels.k024", "Our work") },
  viaMail: { en: "By email", ar:
    marketingArabicOr("business-kit-labels.k025", "By email") },
  viaWeb: { en: "Online", ar:
    marketingArabicOr("business-kit-labels.k026", "Online") },
  viaWhatsApp: { en: "On WhatsApp", ar:
    marketingArabicOr("business-kit-labels.k027", "On WhatsApp") },
  viaPhone: { en: "By phone", ar:
    marketingArabicOr("business-kit-labels.k028", "By phone") },
  mailAct: { en: "Email", ar:
    marketingArabicOr("business-kit-labels.k029", "Email") },
  webAct: { en: "Website", ar:
    marketingArabicOr("business-kit-labels.k030", "Website") },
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
