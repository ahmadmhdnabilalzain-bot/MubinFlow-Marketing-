// One source for both languages: every string is an { en, ar } pair,
// and the pages are built twice from the same tree.
export type Lang = "en" | "ar";
export const LANGS: Lang[] = ["en", "ar"];
export interface T { en: string; ar: string }

export const tx = (x: T, lang: Lang): string => x[lang];
export const join = (...parts: string[]): string => parts.join("");
export const dirOf = (lang: Lang): "ltr" | "rtl" =>
  lang === "ar" ? "rtl" : "ltr";
export const other = (lang: Lang): Lang => (lang === "en" ? "ar" : "en");

/** Page paths, relative to the site root, for the English version. */
export type PageId = "home" | "expertise" | "article";
export const PATHS: Record<PageId, string> = {
  home: "index.html",
  expertise: "expertise.html",
  article: "insights/supply-agreements.html",
};

/** Path of a page in a language: Arabic lives under /ar/. */
export const pathFor = (id: PageId, lang: Lang): string =>
  (lang === "ar" ? "ar/" : "") + PATHS[id];

/** Relative link from one page to another, any language pair. */
export function relLink(from: PageId, fromLang: Lang, to: PageId,
  toLang: Lang, hash = ""): string {
  const a = pathFor(from, fromLang).split("/").slice(0, -1);
  const b = pathFor(to, toLang).split("/");
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const up = "../".repeat(a.length - i);
  return (up + b.slice(i).join("/")).replace(/index\.html$/, "") + hash ||
    "./";
}
