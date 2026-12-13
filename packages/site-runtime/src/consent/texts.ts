// Banner and panel wording, English and Arabic. Plain statements of
// what each choice does; no claim about any law or standard.
// ARABIC: written for layout and plain meaning; the attested-usage check
// (LEDGER 4cx) is still pending.
export interface Row { title: string; description: string }
export interface Texts {
  dir: "ltr" | "rtl";
  title: string; description: string;
  acceptAll: string; rejectAll: string; manage: string;
  prefsTitle: string; save: string; close: string; accept: string;
  rows: Record<"necessary" | "analytics" | "marketing" | "preferences",
    Row>;
}

export const EN: Texts = {
  dir: "ltr",
  title: "Your choice about cookies",
  description: "We use cookies the site needs to work. With your "
    + "agreement we also measure visits and show relevant adverts. "
    + "Nothing else runs until you choose.",
  acceptAll: "Accept all", rejectAll: "Reject all",
  manage: "Manage choices", prefsTitle: "Cookie choices",
  save: "Save my choices", close: "Close", accept: "Accept all",
  rows: {
    necessary: { title: "Needed for the site",
      description: "Keeps the site working and remembers this choice. "
        + "Always on." },
    analytics: { title: "Measuring visits",
      description: "Counts visits and pages so we can improve the "
        + "site." },
    marketing: { title: "Adverts",
      description: "Lets us measure our adverts and show you relevant "
        + "ones, including by sending sign-up and purchase events to "
        + "advertising platforms." },
    preferences: { title: "Your settings",
      description: "Remembers choices such as language." },
  },
};

export const AR: Texts = {
  dir: "rtl",
  title: "خيارك بشأن ملفات تعريف الارتباط",
  description: "نستخدم ملفات تعريف الارتباط اللازمة لعمل الموقع. "
    + "وبموافقتك نقيس الزيارات ونعرض إعلانات مناسبة. "
    + "لا يعمل شيء آخر حتى تختار.",
  acceptAll: "قبول الكل", rejectAll: "رفض الكل",
  manage: "إدارة الخيارات", prefsTitle: "خيارات ملفات تعريف الارتباط",
  save: "حفظ خياراتي", close: "إغلاق", accept: "قبول الكل",
  rows: {
    necessary: { title: "لازمة لعمل الموقع",
      description: "تُبقي الموقع يعمل وتحفظ هذا الاختيار. مفعّلة دائماً." },
    analytics: { title: "قياس الزيارات",
      description: "تحصي الزيارات والصفحات لنحسّن الموقع." },
    marketing: { title: "الإعلانات",
      description: "تتيح لنا قياس إعلاناتنا وعرض إعلانات مناسبة لك، "
        + "ومنها إرسال أحداث التسجيل والشراء إلى منصات الإعلان." },
    preferences: { title: "إعداداتك",
      description: "تحفظ خيارات مثل اللغة." },
  },
};

export const TEXTS = { en: EN, ar: AR } as const;
export type Lang = keyof typeof TEXTS;
