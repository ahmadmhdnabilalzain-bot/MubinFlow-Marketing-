// One source for both languages: every visible string is a Bi.
export type Lang = "en" | "ar";
export interface Bi { en: string; ar: string }

export const LANGS: Lang[] = ["en", "ar"];

export function t(b: Bi, lang: Lang): string {
  return b[lang];
}

export const dirOf = (lang: Lang): "ltr" | "rtl" =>
  lang === "ar" ? "rtl" : "ltr";

export type PageId = "home" | "services" | "doctors" | "book";

export const PAGE_PATHS: Record<PageId, string> = {
  home: "",
  services: "services/",
  doctors: "doctors/",
  book: "book/",
};

/** Site-absolute URL of a page in a language. */
export function hrefOf(page: PageId, lang: Lang): string {
  const base = lang === "ar" ? "/ar/" : "/";
  return base + PAGE_PATHS[page];
}
