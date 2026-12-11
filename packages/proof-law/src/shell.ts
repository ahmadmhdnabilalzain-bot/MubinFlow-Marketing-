// The parts every page shares: head, masthead, contact band, footer.
import { CONTACT, EMAIL, FIRM, FIRM_SHORT, FOOTER, NAV, PHONE }
  from "./content-common";
import { siteCss } from "./css";
import { FONT_FILES } from "./css-base";
import { dirOf, other, pathFor, relLink, tx, type Lang, type PageId }
  from "./i18n";

export const SITE_URL = "https://harbourwynne.example/";

export const esc = (s: string): string => s.replace(/&/g, "&amp;")
  .replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** "../" repeated once per folder level: the root from a page. */
export const rootOf = (id: PageId, lang: Lang): string =>
  "../".repeat(pathFor(id, lang).split("/").length - 1);

export interface Meta { title: string; description: string }

export function head(id: PageId, lang: Lang, m: Meta): string {
  const root = rootOf(id, lang);
  const alt = relLink(id, lang, id, other(lang));
  const url = (l: Lang): string => SITE_URL +
    pathFor(id, l).replace(/index\.html$/, "");
  const pre = (f: string): string => `<link rel="preload" as="font" ` +
    `type="font/woff2" href="${root}${f}" crossorigin>`;
  const fonts = [pre(FONT_FILES.latin),
    ...(lang === "ar" ? [pre(FONT_FILES.arabic)] : [])].join("\n");
  const redirect = `(function(){var m=location.search.match(` +
    `/[?&]lang=(ar|en)/);if(m&&m[1]!==document.documentElement.lang)` +
    `location.replace(${JSON.stringify(alt)}+location.hash)})()`;
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.description)}">
<meta name="theme-color" content="#F5F1E8">
<link rel="alternate" hreflang="en" href="${url("en")}">
<link rel="alternate" hreflang="ar" href="${url("ar")}">
<link rel="alternate" hreflang="x-default" href="${url("en")}">
<link rel="canonical" href="${url(lang)}">
${fonts}
<script>${redirect}</script>
<style>${siteCss(root)}</style>
<script type="module" src="${root}app.js"></script>
</head>`;
}

export function masthead(id: PageId, lang: Lang): string {
  const l = (to: PageId): string => relLink(id, lang, to, lang);
  const cur = (p: PageId): string => id === p ? ' aria-current="page"' : "";
  return `<a class="skip" href="#main">${tx(NAV.skip, lang)}</a>
<header class="mast"><div class="wrap">
<a class="mark" href="${l("home")}" translate="no">${tx(FIRM, lang)}</a>
<nav class="nav" aria-label="${tx(NAV.menu, lang)}">
<a href="${l("expertise")}"${cur("expertise")}>${tx(NAV.expertise, lang)}</a>
<a href="${l("article")}"${cur("article")}>${tx(NAV.article, lang)}</a>
<a href="#contact">${tx(NAV.contact, lang)}</a>
<a class="lang" href="${relLink(id, lang, id, other(lang))}"
hreflang="${other(lang)}" lang="${other(lang)}"
aria-label="${tx(NAV.switchLabel, lang)}">${tx(NAV.switchTo, lang)}</a>
</nav></div></header>`;
}

export const arrow = (): string =>
  '<span class="arrow" aria-hidden="true">→</span>';

export function contactBand(lang: Lang): string {
  return `<section class="contact" id="contact" aria-labelledby="ct">
<div class="wrap g">
<div class="c-1-7">
<p class="eyebrow">${tx(CONTACT.eyebrow, lang)}</p>
<h2 class="h2" id="ct" style="margin-block:.8rem 1rem">${tx(CONTACT.title,
  lang)}</h2>
<p>${tx(CONTACT.text, lang)}</p>
<a class="btn" href="mailto:${EMAIL}">${tx(CONTACT.action, lang)} ${arrow()}</a>
<p class="tel">${tx(CONTACT.phone, lang)} <a href="tel:${PHONE.replace(/ /g,
  "")}"><bdi>${PHONE}</bdi></a></p>
</div></div></section>`;
}

export function footer(lang: Lang): string {
  return `<footer class="foot"><div class="wrap g">
<div class="c-1-6"><p class="mark" translate="no">${tx(FIRM_SHORT, lang)}</p>
<p>${tx(FOOTER.notice, lang)}</p></div>
<div class="c-8-12"><p><strong>${tx(FOOTER.addressLabel, lang)}</strong><br>
${tx(FOOTER.address, lang)}<br>${tx(FOOTER.hours, lang)}<br>
<a href="mailto:${EMAIL}"><bdi>${EMAIL}</bdi></a></p></div>
</div></footer>`;
}

export function document_(id: PageId, lang: Lang, m: Meta,
  main: string): string {
  return `<!doctype html>
<html lang="${lang}" dir="${dirOf(lang)}">
${head(id, lang, m)}
<body>
${masthead(id, lang)}
<main id="main">
${main}
</main>
${contactBand(lang)}
${footer(lang)}
</body>
</html>
`;
}
