// Fixed labels in both languages. The Arabic here is plain Modern
// Standard, one word or short phrase each. Every Arabic line that a
// file carries is listed in the manifest as `arabicLines`, marked for
// the attested-usage check (4cx): nobody tells a client a native
// speaker checked it.
import type { Lang } from "./types";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/business-kit-labels.json";
const arIn = marketingArabicIn("business-kit-labels", arGroup);

export const LABELS = {
  profile: { en: "Company profile", ar: arIn("k001", "Company profile") },
  about: { en: "About us", ar: arIn("k002", "About us") },
  services: { en: "Our services", ar: arIn("k003", "Our services") },
  team: { en: "Our team", ar: arIn("k004", "Our team") },
  contact: { en: "Contact", ar: arIn("k005", "Contact") },
  credentials: { en: "Certificates and memberships",
    ar: arIn("k006", "Certificates and memberships") },
  licence: { en: "Licence", ar: arIn("k007", "Licence") },
  trn: { en: "Tax registration number", ar:
    arIn("k008", "Tax registration number") },
  phone: { en: "Phone", ar: arIn("k009", "Phone") },
  whatsapp: { en: "WhatsApp", ar: arIn("k010", "WhatsApp") },
  email: { en: "Email", ar: arIn("k011", "Email") },
  web: { en: "Website", ar: arIn("k012", "Website") },
  address: { en: "Address", ar: arIn("k013", "Address") },
  hours: { en: "Opening hours", ar: arIn("k014", "Opening hours") },
  saveContact: { en: "Save contact", ar: arIn("k015", "Save contact") },
  scanToSave: { en: "Scan to save", ar: arIn("k016", "Scan to save") },
  share: { en: "Share", ar: arIn("k017", "Share") },
  map: { en: "Map", ar: arIn("k018", "Map") },
  quote: { en: "Request a quote", ar: arIn("k019", "Request a quote") },
  book: { en: "Book an appointment", ar: arIn("k020", "Book an appointment") },
  menu: { en: "See the menu", ar: arIn("k021", "See the menu") },
  consult: { en: "Book a consultation", ar:
    arIn("k022", "Book a consultation") },
  ourServices: { en: "What we do", ar: arIn("k023", "What we do") },
  ourWork: { en: "Our work", ar: arIn("k024", "Our work") },
  viaMail: { en: "By email", ar: arIn("k025", "By email") },
  viaWeb: { en: "Online", ar: arIn("k026", "Online") },
  viaWhatsApp: { en: "On WhatsApp", ar: arIn("k027", "On WhatsApp") },
  viaPhone: { en: "By phone", ar: arIn("k028", "By phone") },
  mailAct: { en: "Email", ar: arIn("k029", "Email") },
  webAct: { en: "Website", ar: arIn("k030", "Website") },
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
