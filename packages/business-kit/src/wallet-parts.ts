// What both wallet passes say, drawn once from the confirmed view: the
// person, the organisation, the contact rows, and the two languages.
// A street address shows only for a shop or clinic that people visit
// (card ban 43), the same rule as the card page.
import type { Identity } from "@payroll/marketing-brand-kit";
import { contrast } from "@payroll/marketing-brand-kit";
import { onGround, tokensOf } from "./design";
import type { View } from "./gate";
import { label } from "./labels";
import { vcard } from "./vcard";

export type Row = { key: string; label: string; value: string };
export type Words = { en: string; ar?: string };

/** Everything a pass shows, by language where the words differ. */
export type Facts = {
  name: Words; title: Words; org: Words; about: Words;
  address?: Words; phone: string; email: string; web?: string;
  whatsapp?: string;
};

export function factsOf(en: View, ar: View | undefined, i: number): Facts {
  const p = en.people[i]!, pa = ar?.people[i];
  const w = (e: string, a?: string): Words => a ? { en: e, ar: a } :
    { en: e };
  const f: Facts = { name: w(p.name, pa?.name), title: w(p.title, pa?.title),
    org: w(en.name, ar?.name), about: w(en.about, ar?.about),
    phone: p.phone ?? en.phones[0]!, email: p.email ?? en.email };
  if (en.web) f.web = en.web;
  if (en.whatsapp) f.whatsapp = en.whatsapp;
  if (en.store && en.address) f.address = w(en.address, ar?.address);
  return f;
}

/** The pass colours: the kit's paper and ink, so a colour logo stays
 * legible; labels in the primary when it reads on the paper. */
export function colours(id: Identity): { bg: string; fg: string;
  label: string } {
  const t = tokensOf(id), fg = onGround(t, t.paper);
  return { bg: t.paper, fg,
    label: contrast(t.primary, t.paper) >= 3 ? t.primary : fg };
}

export const rgb = (hex: string): string => {
  const n = parseInt(hex.replace("#", ""), 16);
  return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`;
};

/** The label words, English then Arabic. */
export const WALLET_LABELS = ["phone", "email", "web", "address",
  "whatsapp", "about"] as const;
export const labelsOf = (ar: boolean) => {
  return WALLET_LABELS.map((k) => ({ k, en: label(k, "en"),
    ...(ar ? { ar: label(k, "ar") } : {}) }));
};

const bare = (v: View): View => { const { address: _a, ...r } = v; return r; };

/** The vCard in the barcode: the card's own, but with no street
 * address unless the client is a shop or clinic that people visit. */
export function passVcard(en: View, ar: View | undefined, i: number):
  string {
  if (en.store) return vcard(en, ar, i);
  return vcard(bare(en), ar ? bare(ar) : undefined, i);
}
