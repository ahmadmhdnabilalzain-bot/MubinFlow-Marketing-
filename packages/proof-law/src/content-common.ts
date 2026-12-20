import { join, type T } from "./i18n";
import { marketingArabicOr } from "@payroll/contract";

export const FIRM: T = {
  en: "Harbour Wynne Advocates",
  ar:
    marketingArabicOr("proof-law-content-common.k001",
      "Harbour Wynne Advocates"),
};
export const FIRM_SHORT: T = { en: "Harbour Wynne", ar:
  marketingArabicOr("proof-law-content-common.k002", "Harbour Wynne") };
export const EMAIL = "desk@harbourwynne.example";
export const PHONE = "+971 2 000 0000";
export const REF = "HW-2026-114";

export const NAV = {
  expertise: { en: "Expertise", ar:
    marketingArabicOr("proof-law-content-common.k003", "Expertise") } as T,
  article: { en: "Notes", ar:
    marketingArabicOr("proof-law-content-common.k004", "Notes") } as T,
  contact: { en: "Contact", ar:
    marketingArabicOr("proof-law-content-common.k005", "Contact") } as T,
  skip: { en: "Skip to content", ar:
    marketingArabicOr("proof-law-content-common.k006",
      "Skip to content") } as T,
  menu: { en: "Main", ar:
    marketingArabicOr("proof-law-content-common.k007", "Main") } as T,
  switchTo: { en: "العربية", ar: "English" } as T,
  switchLabel: { en: "Read this page in Arabic",
    ar: "اقرأ هذه الصفحة بالإنجليزية" } as T,
};

export const FOOTER = {
  addressLabel: { en: "Office", ar:
    marketingArabicOr("proof-law-content-common.k008", "Office") } as T,
  address: {
    en: "Level 14, Tower B, Al Maryah Island, Abu Dhabi",
    ar:
      marketingArabicOr("proof-law-content-common.k009",
        "Level 14, Tower B, Al Maryah Island, Abu Dhabi"),
  } as T,
  hours: { en: "Sunday to Thursday, 8:30 to 17:30",
    ar:
      marketingArabicOr("proof-law-content-common.k010",
        "Sunday to Thursday, 8:30 to 17:30") } as T,
  notice: {
    en: join("This is a demonstration site for an invented firm. ",
      "Nothing here is legal advice."),
    ar: join("هذا موقع تجريبي لمكتب افتراضي. ",
      "لا يُعدّ أي محتوى فيه استشارة قانونية."),
  } as T,
};

export const CONTACT = {
  eyebrow: { en: "Contact", ar:
    marketingArabicOr("proof-law-content-common.k011", "Contact") } as T,
  title: { en: "Tell us what you are about to sign.",
    ar:
      marketingArabicOr("proof-law-content-common.k012",
        "Tell us what you are about to sign.") } as T,
  text: {
    en: join("A partner reads every first message and replies within ",
      "one working day, with the questions we would ask next."),
    ar: join("يقرأ أحد الشركاء كل رسالة أولى ويرد خلال يوم عمل واحد، ",
      "مع الأسئلة التي سنطرحها بعد ذلك."),
  } as T,
  action: { en: "Write to the desk", ar:
    marketingArabicOr("proof-law-content-common.k013",
      "Write to the desk") } as T,
  phone: { en: "Or call", ar:
    marketingArabicOr("proof-law-content-common.k014", "Or call") } as T,
};
