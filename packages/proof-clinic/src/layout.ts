import { ADDRESS, BRAND, HOURS, LANG_SWITCH, META, NAV, PHONE,
  SITE_URL } from "./content-core";
import { FOOTER } from "./content-pages";
import { dirOf, hrefOf, t, type Lang, type PageId } from "./i18n";
import { MARK } from "./art";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-clinic-layout.json";
const arIn = marketingArabicIn("proof-clinic-layout", arGroup);

const other = (l: Lang): Lang => (l === "en" ? "ar" : "en");

function head(page: PageId, lang: Lang): string {
  const m = META[page];
  const alts = (["en", "ar"] as Lang[]).map((l) =>
    `<link rel="alternate" hreflang="${l}" href="${SITE_URL}`
    + `${hrefOf(page, l)}">`).join("\n");
  const fonts = lang === "ar"
    ? ["ibm-plex-sans-arabic-arabic-400-normal",
      "ibm-plex-sans-arabic-arabic-600-normal",
      "ibm-plex-sans-latin-400-normal"]
    : ["ibm-plex-sans-latin-400-normal", "fraunces-latin-500-normal"];
  const pre = fonts.map((f) => `<link rel="preload"
 href="/assets/fonts/${f}.woff2" as="font" type="font/woff2"
 crossorigin>`).join("\n");
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t(m.title, lang)}</title>
<meta name="description" content="${t(m.description, lang)}">
<meta name="theme-color" content="#0f5c58">
${alts}
<link rel="alternate" hreflang="x-default" href="${SITE_URL}/">
${pre}
<link rel="stylesheet" href="/assets/site.css">`;
}

const redirect = (page: PageId) => `<script>
if(new URLSearchParams(location.search).get("lang")==="ar"){
location.replace("${hrefOf(page, "ar")}")}</script>`;

function header(page: PageId, lang: Lang): string {
  const links = NAV.map((n) => {
    const cur = n.page === page ? ' aria-current="page"' : "";
    return `<a href="${hrefOf(n.page, lang)}"${cur}>`
      + `${t(n.label, lang)}</a>`;
  }).join("");
  return `<header class="top"><div class="wrap top__in">
<a class="brand" href="${hrefOf("home", lang)}">${MARK}
<span>${t(BRAND, lang)}</span></a>
<a class="lang" href="${hrefOf(page, other(lang))}"
 hreflang="${other(lang)}" lang="${other(lang)}">
${t(LANG_SWITCH, lang)}</a>
<nav class="nav" aria-label="${lang === "ar" ? arIn("k001", "Main") : "Main"}">
${links}</nav></div></header>`;
}

function footer(lang: Lang): string {
  return `<footer class="foot"><div class="wrap foot__in">
<p class="foot__brand">${t(BRAND, lang)}</p>
<p>${t(ADDRESS, lang)}</p><p>${t(HOURS, lang)}</p>
<p><a href="tel:${PHONE.replace(/\s/g, "")}" dir="ltr">${PHONE}</a></p>
<p class="foot__note">${t(FOOTER.line, lang)}</p></div></footer>`;
}

export function shell(page: PageId, lang: Lang, main: string,
  script = ""): string {
  return `<!doctype html>
<html lang="${lang}" dir="${dirOf(lang)}">
<head>
${head(page, lang)}
${lang === "en" ? redirect(page) : ""}
</head>
<body class="page-${page}">
<a class="skip" href="#main">${t(FOOTER.skip, lang)}</a>
${header(page, lang)}
<main id="main">${main}</main>
${footer(lang)}
${script}
</body></html>
`;
}
