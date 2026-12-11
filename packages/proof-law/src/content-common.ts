import { join, type T } from "./i18n";

export const FIRM: T = {
  en: "Harbour Wynne Advocates",
  ar: "هاربر واين للمحاماة",
};
export const FIRM_SHORT: T = { en: "Harbour Wynne", ar: "هاربر واين" };
export const EMAIL = "desk@harbourwynne.example";
export const PHONE = "+971 2 000 0000";
export const REF = "HW-2026-114";

export const NAV = {
  expertise: { en: "Expertise", ar: "مجالات الخبرة" } as T,
  article: { en: "Notes", ar: "ملاحظات" } as T,
  contact: { en: "Contact", ar: "تواصل معنا" } as T,
  skip: { en: "Skip to content", ar: "تخطَّ إلى المحتوى" } as T,
  menu: { en: "Main", ar: "القائمة الرئيسية" } as T,
  switchTo: { en: "العربية", ar: "English" } as T,
  switchLabel: { en: "Read this page in Arabic",
    ar: "اقرأ هذه الصفحة بالإنجليزية" } as T,
};

export const FOOTER = {
  addressLabel: { en: "Office", ar: "المكتب" } as T,
  address: {
    en: "Level 14, Tower B, Al Maryah Island, Abu Dhabi",
    ar: "الطابق 14، البرج ب، جزيرة الماريه، أبوظبي",
  } as T,
  hours: { en: "Sunday to Thursday, 8:30 to 17:30",
    ar: "من الأحد إلى الخميس، 8:30 إلى 17:30" } as T,
  notice: {
    en: join("This is a demonstration site for an invented firm. ",
      "Nothing here is legal advice."),
    ar: join("هذا موقع تجريبي لمكتب افتراضي. ",
      "لا يُعدّ أي محتوى فيه استشارة قانونية."),
  } as T,
};

export const CONTACT = {
  eyebrow: { en: "Contact", ar: "تواصل معنا" } as T,
  title: { en: "Tell us what you are about to sign.",
    ar: "أخبرنا بما أنت على وشك توقيعه." } as T,
  text: {
    en: join("A partner reads every first message and replies within ",
      "one working day, with the questions we would ask next."),
    ar: join("يقرأ أحد الشركاء كل رسالة أولى ويرد خلال يوم عمل واحد، ",
      "مع الأسئلة التي سنطرحها بعد ذلك."),
  } as T,
  action: { en: "Write to the desk", ar: "اكتب إلى المكتب" } as T,
  phone: { en: "Or call", ar: "أو اتصل" } as T,
};
