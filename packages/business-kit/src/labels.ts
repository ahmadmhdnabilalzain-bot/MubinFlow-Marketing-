// Fixed labels in both languages. The Arabic here is plain Modern
// Standard, one word or short phrase each. Every Arabic line that a
// file carries is listed in the manifest as `arabicLines`, marked for
// the attested-usage check (4cx): nobody tells a client a native
// speaker checked it.
import { marketingClientLine } from "@payroll/contract";
import type { Lang } from "./types";

/** One label from the client Arabic store; English until it is gated. */
export const L = (id: string) => marketingClientLine(`print-labels.${id}`);

export const LABELS = {
  profile: L("profile"),
  about: L("about"),
  services: L("services"),
  team: L("team"),
  contact: L("contact"),
  credentials: L("credentials"),
  licence: L("licence"),
  trn: L("trn"),
  phone: L("phone"),
  whatsapp: L("whatsapp"),
  email: L("email"),
  web: L("web"),
  address: L("address"),
  hours: L("hours"),
  saveContact: L("saveContact"),
  scanToSave: L("scanToSave"),
  share: L("share"),
  map: L("map"),
  quote: L("quote"),
  book: L("book"),
  menu: L("menu"),
  consult: L("consult"),
  ourServices: L("ourServices"),
  ourWork: L("ourWork"),
  viaMail: L("viaMail"),
  viaWeb: L("viaWeb"),
  viaWhatsApp: L("viaWhatsApp"),
  viaPhone: L("viaPhone"),
  mailAct: L("mailAct"),
  webAct: L("webAct"),
} as const;

export type LabelId = keyof typeof LABELS;
export const label = (id: LabelId, lang: Lang): string => LABELS[id][lang];

export type ArabicLine = { text: string; source: "label" | "client";
  check: "attested-usage-pending" };

const ARABIC = /[\u0600-\u06FF]/;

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
