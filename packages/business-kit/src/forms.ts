// Repeatable print documents on pdfme (pdfme/pdfme, MIT): quotation,
// invoice, letterhead with a text block, certificate. Each takes the
// brand identity for colour, type and lockup, and the data sheet for
// the sender. English, Arabic (laid out right to left) or both. The
// forms name fields only; none claims to meet any authority's rules.
import type { Identity } from "@payroll/marketing-brand-kit";
import { identityGaps, tokensOf } from "./design";
import { Doc } from "./forms-doc";
import { commercialPage } from "./forms-commercial";
import { certificatePage, letterPage } from "./forms-letter";
import { FORM_LABELS } from "./forms-labels";
import { type FormLang, parseForm } from "./forms-types";
import { type DataSheet, KitRefused } from "./types";
import { sheetGaps, viewOf } from "./gate";
import { arabicLines } from "./labels";

export type FormInput = { identity: Identity; sheet: DataSheet;
  lang: FormLang; data: unknown };

/** The finished form as PDF bytes; refuses with every reason. */
export async function renderForm(i: FormInput): Promise<Uint8Array> {
  const f = parseForm(i.data);
  const langs = i.lang === "both" ? (["en", "ar"] as const) : [i.lang];
  const gaps = [...sheetGaps(i.sheet),
    ...langs.flatMap((l) => identityGaps(i.identity, l))];
  const views = langs.map((l) => viewOf(i.sheet, l));
  if (gaps.length) throw new KitRefused([...new Set(gaps)]);
  const d = new Doc(i.lang === "ar", tokensOf(i.identity));
  if (f.kind === "letterhead") letterPage(d, i.identity, f, views, i.lang);
  else if (f.kind === "certificate") {
    certificatePage(d, i.identity, f, views, i.lang);
  } else commercialPage(d, i.identity, f, views, i.lang);
  return d.pdf();
}

/** The Arabic labels a form carries, marked for the usage check. */
export const formArabicLines = () => arabicLines(
  Object.values(FORM_LABELS).map((l) => l.ar), "label");

export { FORM_KINDS, FORM_LANGS, MAX_ROWS, formSchema, parseForm,
  type FormData, type FormKind, type FormLang } from "./forms-types";
export { FORM_LABELS } from "./forms-labels";
export { money, totals, visual } from "./forms-text";
