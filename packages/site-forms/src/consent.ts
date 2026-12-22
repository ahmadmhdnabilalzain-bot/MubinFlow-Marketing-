// The consent line, in both languages. It says who may use what and
// for what, and that the visitor can ask them to stop. It states what
// the client will do with the enquiry; it claims no compliance. The
// words are the page's; the handler records only that the visitor
// ticked this line (`how: form`) and when.
import { clientLine } from "../../../org/client-arabic/lines";
import type { FormSpec, Lang } from "./spec";

export const CONSENT_LINES: Record<Lang, (business: string) => string> = {
  en: (b) => clientLine("site-forms.consent", { business: b }).en,
  ar: (b) => clientLine("site-forms.consent", { business: b }).ar,
};

export const consentLine = (spec: FormSpec, lang: Lang): string =>
  spec.consentText?.[lang] ?? CONSENT_LINES[lang](spec.business[lang]);
