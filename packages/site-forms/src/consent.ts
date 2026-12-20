// The consent line, in both languages. It says who may use what and
// for what, and that the visitor can ask them to stop. It states what
// the client will do with the enquiry; it claims no compliance. The
// words are the page's; the handler records only that the visitor
// ticked this line (`how: form`) and when.
import type { FormSpec, Lang } from "./spec";

export const CONSENT_LINES: Record<Lang, (business: string) => string> = {
  en: (b) => `I agree that ${b} may use my name, email address and `
    + "phone number to reply to this enquiry and follow it up. I can "
    + "ask them to stop at any time.",
  ar: (b) => `أوافق على أن تستخدم ${b} اسمي وبريدي الإلكتروني `
    + "ورقم هاتفي للرد على هذا الاستفسار ومتابعته، ويمكنني أن أطلب "
    + "منها التوقف عن ذلك في أي وقت.",
};

export const consentLine = (spec: FormSpec, lang: Lang): string =>
  CONSENT_LINES[lang](spec.business[lang]);
