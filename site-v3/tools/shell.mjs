// The page shell shared by every page: head, header, line wrapping.
import { socialMeta, jsonLd } from "./meta.mjs";

export const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
export const rich = (s) => (s.includes("<bdi") ? s : esc(s));
export const PAGES = ["", "about", "marketing", "contact", "privacy",
  "terms"];
export const LANGS = ["en", "ar"];

/** Path on the site: "/", "/ar/", "/about/", "/ar/about/". */
export const hrefOf = (lang, p) =>
  `${lang === "ar" ? "/ar" : ""}/${p ? `${p}/` : ""}`.replace("//", "/");
export const urlOf = (lang, p) => `https://mubinflow.ae${hrefOf(lang, p)}`;
/** The folder a page is written to. */
export const fileOf = (lang, p) =>
  `${lang === "ar" ? "ar/" : ""}${p ? `${p}/` : ""}index.html`;

export function head(lang, p, meta, extra = "") {
  const link = (l, href) =>
    `<link rel="alternate" hreflang="${l}" href="${href}">`;
  return `<!doctype html>
<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="color-scheme" content="dark light">
${socialMeta(lang, meta, (l) => urlOf(l, p))}
${p ? "" : jsonLd((l) => urlOf(l, p))}
<link rel="canonical" href="${urlOf(lang, p)}">
${link("en", urlOf("en", p))}
${link("ar", urlOf("ar", p))}
${link("x-default", urlOf("en", p))}
<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/brand/app-icon-180.png">
${extra}<script type="module" src="/src/${p ? "page" : "main"}.js"></script>
</head>`;
}

export function bar(lang, s, p) {
  const o = lang === "en" ? "ar" : "en";
  return `<header class="bar">
  <a class="mark" href="${hrefOf(lang, "")}" lang="en"
    aria-label="MubinFlow">
    <img src="/brand/mubinflow-wordmark-paper.svg" alt="MubinFlow"
      width="172" height="24"></a>
  <a class="lang" lang="${o}" href="${hrefOf(o, p)}"
    hreflang="${o}">${esc(s.nav.other)}</a>
</header>`;
}

// Lines stay within 80 columns: break at spaces (HTML collapses them).
export function wrap(html) {
  return html.split("\n").map((line) => {
    const out = [];
    let rest = line;
    while (rest.length > 80) {
      const sp = rest.lastIndexOf(" ", 80);
      const tg = rest.lastIndexOf("><", 79) + 1;
      if (sp < 1 && tg < 1) break;
      const cut = Math.max(sp, tg);
      out.push(rest.slice(0, cut));
      rest = rest.slice(cut === sp ? cut + 1 : cut);
    }
    out.push(rest);
    return out.join("\n");
  }).join("\n");
}
