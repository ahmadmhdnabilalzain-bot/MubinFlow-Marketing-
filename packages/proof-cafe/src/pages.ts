// The three pages, each in two languages, built from content.ts.
import { pageTransitionCss } from "@payroll/marketing-site-runtime";
import { COPY, type Copy, type Lang, type Page } from "./content";
import { posterSvg } from "./poster";
import { BASE, FONTS } from "./styles";
import { PAGES } from "./styles-pages";
import { menuMain } from "./pages-menu";
import { visitMain } from "./pages-visit";

import { FILE, PAGE_LIST } from "./files";

const ARROW = `<svg viewBox="0 0 20 20" aria-hidden="true" fill="none" ` +
  `stroke="currentColor" stroke-width="2.2"><path d="M4 10h12m-5-5 5 5` +
  `-5 5"/></svg>`;

// Where a link goes: Arabic pages live in /ar/, so they climb out.
const root = (lang: Lang): string => (lang === "ar" ? "../" : "");
const num = (lang: Lang, n: number): string =>
  new Intl.NumberFormat(lang === "ar" ? "ar-AE" : "en-AE").format(n);

function header(lang: Lang, page: Page, t: Copy): string {
  const other: Lang = lang === "ar" ? "en" : "ar";
  const sw = lang === "ar" ? `../${FILE[page]}` : `ar/${FILE[page]}`;
  const links = PAGE_LIST.map((p) => `<a href="${FILE[p]}"${
    p === page ? ' aria-current="page"' : ""}>${t.nav[p]}</a>`).join("");
  return `<a class="skip" href="#main">${t.skip}</a>
<header class="wrap bar"><a class="brand" href="${FILE.home}">` +
    `<i></i>${t.brand}</a>
<nav class="nav" aria-label="${t.brand}">${links}` +
    `<a class="lang" href="${sw}" hreflang="${other}" lang="${other}">` +
    `${t.switchTo}</a></nav></header>`;
}

function button(href: string, label: string): string {
  return `<a class="btn btn-primary" href="${href}">${label}${ARROW}</a>`;
}

function home(lang: Lang, t: Copy): string {
  const h = t.home;
  const craft = h.craft.map((c, i) => `<div class="craft" data-reveal>` +
    `<b aria-hidden="true">${num(lang, i + 1)}</b><h3>${c.h}</h3>` +
    `<p>${c.p}</p></div>`).join("");
  const stats = h.stats.map((s) => `<div class="stat" data-reveal>` +
    `<b data-count="${s.n}">${num(lang, s.n)}</b>` +
    `<span>${s.label}</span></div>`).join("");
  return `<section class="hero dark"><div class="wrap">
<div><p class="eyebrow">${h.eyebrow}</p><h1>${h.h1}</h1>
<p class="lead">${h.lead}</p>
<div class="cta">${button(FILE.menu, h.cta)}</div>
<p class="hint">${h.hint}</p></div>
<div class="stage" data-stage><div class="poster">${posterSvg(lang)}` +
    `</div></div></div></section>
<section class="sec"><div class="wrap"><h2 data-reveal>${h.craftH}</h2>
<div class="grid3">${craft}</div></div></section>
<section class="sec stats"><div class="wrap grid3">${stats}</div></section>
<section class="sec"><div class="wrap visit-band" data-reveal>
<div><h2>${h.visitH}</h2><p>${h.visitP}</p></div>
<div><a class="btn btn-ghost" href="${FILE.visit}">${h.visitCta}` +
    `${ARROW}</a></div>
</div></section>`;
}

function head(t: Copy, page: Page, lang: Lang): string {
  const r = root(lang);
  const font = (f: string) => `<link rel="preload" as="font" ` +
    `type="font/woff2" crossorigin href="${r}fonts/${f}.woff2">`;
  const fonts = lang === "ar" ?
    font("noto-kufi-arabic-arabic-wght-normal") +
    font("noto-sans-arabic-arabic-wght-normal") :
    font("fraunces-latin-wght-normal") + font("inter-latin-wght-normal");
  // ?lang=ar on an English page goes to the Arabic page, before paint.
  const go = lang === "en" ? `<script>if(/[?&]lang=ar/.test(` +
    `location.search))location.replace("ar/${FILE[page]}")</script>` : "";
  return `<meta charset="utf-8"><title>${t.titles[page]}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${t.descriptions[page]}">
<meta name="theme-color" content="#1b110b">
<link rel="icon" href="data:,">${go}${fonts}
<style>${FONTS.replaceAll("%R%", r)}${BASE}${PAGES}` +
    `${pageTransitionCss(lang === "ar")}</style>`;
}

export function renderPage(lang: Lang, page: Page): string {
  const t = COPY[lang];
  const main = page === "home" ? home(lang, t) :
    page === "menu" ? menuMain(lang, t, button) :
    visitMain(lang, t, button);
  return `<!doctype html>
<html lang="${lang}" dir="${t.dir}"><head>${head(t, page, lang)}` +
    `</head><body data-page="${page}">
<div class="dark">${header(lang, page, t)}</div>
<main id="main">${main}</main>
<footer class="dark"><div class="wrap"><p>${t.footer}</p></div></footer>
<script type="module" src="${root(lang)}client.js"></script>
</body></html>`;
}
