export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "mf_locale";

export const isLocale = (v: unknown): v is Locale =>
  typeof v === "string" && (LOCALES as readonly string[]).includes(v);

/** The direction of writing of a locale. */
export const dirOf = (l: Locale): "ltr" | "rtl" =>
  l === "ar" ? "rtl" : "ltr";

/** The form of numbers, dates and money for a reader. */
export const intlTag = (l: Locale): string =>
  l === "ar" ? "ar-AE" : "en-GB";

/** The agency works on Gulf time. */
export const TIME_ZONE = "Asia/Dubai";
