import { join, type T } from "./i18n";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-law-content-common.json";
const arIn = marketingArabicIn("proof-law-content-common", arGroup);

export const FIRM: T = {
  en: "Harbour Wynne Advocates",
  ar: arIn("k001", "Harbour Wynne Advocates"),
};
export const FIRM_SHORT: T = { en: "Harbour Wynne", ar:
  arIn("k002", "Harbour Wynne") };
export const EMAIL = "desk@harbourwynne.example";
export const PHONE = "+971 2 000 0000";
export const REF = "HW-2026-114";

export const NAV = {
  expertise: { en: "Expertise", ar: arIn("k003", "Expertise") } as T,
  article: { en: "Notes", ar: arIn("k004", "Notes") } as T,
  contact: { en: "Contact", ar: arIn("k005", "Contact") } as T,
  skip: { en: "Skip to content", ar: arIn("k006", "Skip to content") } as T,
  menu: { en: "Main", ar: arIn("k007", "Main") } as T,
  switchTo: { en: "العربية", ar: "English" } as T,
  switchLabel: { en: "Read this page in Arabic",
    ar: "اقرأ هذه الصفحة بالإنجليزية" } as T,
};

export const FOOTER = {
  addressLabel: { en: "Office", ar: arIn("k008", "Office") } as T,
  address: {
    en: "Level 14, Tower B, Al Maryah Island, Abu Dhabi",
    ar: arIn("k009", "Level 14, Tower B, Al Maryah Island, Abu Dhabi"),
  } as T,
  hours: { en: "Sunday to Thursday, 8:30 to 17:30",
    ar: arIn("k010", "Sunday to Thursday, 8:30 to 17:30") } as T,
  notice: {
    en: join("This is a demonstration site for an invented firm. ",
      "Nothing here is legal advice."),
    ar: join(arIn("k011", "This is a demonstration site of a fictional firm. "),
      arIn("k012", "No content on it is legal advice.")),
  } as T,
};

export const CONTACT = {
  eyebrow: { en: "Contact", ar: arIn("k013", "Contact") } as T,
  title: { en: "Tell us what you are about to sign.",
    ar: arIn("k014", "Tell us what you are about to sign.") } as T,
  text: {
    en: join("A partner reads every first message and replies within ",
      "one working day, with the questions we would ask next."),
    ar: join(
      arIn("k015",
        "A partner reads every first message and replies within one "
        + "working day, "),
      arIn("k016", "with the questions we will ask next.")),
  } as T,
  action: { en: "Write to the desk", ar:
    arIn("k017", "Write to the desk") } as T,
  phone: { en: "Or call", ar: arIn("k018", "Or call") } as T,
};
