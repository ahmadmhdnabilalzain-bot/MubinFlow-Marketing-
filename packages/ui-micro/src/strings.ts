// Built-in words the controls speak (screen-reader names). Numbers use
// the UAE locales, which keep Latin digits in Arabic.
export type MicroLang = "en" | "ar";

export const MICRO_STRINGS = {
  en: { on: "On", off: "Off", close: "Close", previous: "Previous page",
    next: "Next page", page: "Page", increase: "Increase",
    decrease: "Decrease", pagination: "Pagination",
    breadcrumb: "Breadcrumb", showPath: "Show full path",
    cancel: "Cancel", confirm: "Confirm" },
  ar: { on: "مفعّل", off: "متوقف", close: "إغلاق", previous: "الصفحة السابقة",
    next: "الصفحة التالية", page: "صفحة", increase: "زيادة",
    decrease: "إنقاص", pagination: "التنقل بين الصفحات",
    breadcrumb: "مسار التنقل", showPath: "إظهار المسار كاملاً",
    cancel: "إلغاء", confirm: "تأكيد" },
} as const;

export type MicroWords = Record<keyof typeof MICRO_STRINGS["en"], string>;
export const microWords = (lang: MicroLang): MicroWords =>
  MICRO_STRINGS[lang];

export const microDir = (lang: MicroLang): "ltr" | "rtl" =>
  lang === "ar" ? "rtl" : "ltr";

export const microNumber = (lang: MicroLang, n: number): string =>
  new Intl.NumberFormat(lang === "ar" ? "ar-AE" : "en-AE").format(n);
