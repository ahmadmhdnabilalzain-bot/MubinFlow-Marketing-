// One render function for both languages, so the two pages cannot
// drift. English carries a small script that swaps in the Arabic for
// ?lang=ar; /ar/ is the same page rendered as Arabic from the start.
import { posterSvg } from "../../site-runtime/src/gpu/poster";
import { DICT, DIR, type Lang } from "./content";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../org/client-arabic/groups/proof-gpu-page.json";
const arIn = marketingArabicIn("proof-gpu-page", arGroup);

export const ARABIC_FONTS = [
  "ibm-plex-sans-arabic-arabic-600-normal.woff2",
  "ibm-plex-sans-arabic-arabic-400-normal.woff2"];

export interface Assets { css: string; fonts: string[] }

const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

function head(l: Lang, a: Assets, prefix: string): string {
  const d = DICT[l];
  const pre = a.fonts.map((f) => `<link rel="preload" as="font" ` +
    `type="font/woff2" crossorigin href="${prefix}fonts/${f}">`).join("");
  return `<meta charset="utf-8"><meta name="viewport" ` +
    `content="width=device-width,initial-scale=1">` +
    `<title data-t="title">${esc(d["title"]!)}</title>` +
    `<meta name="description" content="${esc(d["desc"]!)}">` +
    `<meta name="theme-color" content="#051a2a">` +
    `<link rel="alternate" hreflang="en" href="${prefix || "./"}">` +
    `<link rel="alternate" hreflang="ar" href="${prefix}ar/">` +
    `${pre}<style>${a.css}</style>`;
}

const t = (l: Lang, k: string): string =>
  `data-t="${k}">${esc(DICT[l][k]!)}`;

function header(l: Lang, prefix: string): string {
  const other = l === "en" ? `${prefix}ar/` : prefix || "./";
  const ol = l === "en" ? "ar" : "en";
  return `<header class="top"><a class="brand" href="#top">` +
    `<b ${t(l, "brand")}</b><span ${t(l, "brand_sub")}</span></a>` +
    `<nav class="nav" aria-label="${l === "en" ? "Main" :
      arIn("k001", "Main")}">` +
    ["process", "basis", "services", "contact"].map((k) =>
      `<a href="#${k}" ${t(l, "nav_" + k)}</a>`).join("") +
    `<a class="lang" href="${other}" hreflang="${ol}" lang="${ol}" ` +
    `${t(l, "switch")}</a></nav></header>`;
}

function hero(l: Lang): string {
  const svg = posterSvg({ rtl: l === "ar" });
  return `<section class="hero" id="top" data-field ` +
    `aria-describedby="field-alt"><div data-gpu-poster>${svg}</div>` +
    `<div class="hero-copy"><p class="eyebrow" ${t(l, "eyebrow")}</p>` +
    `<h1 ${t(l, "h1")}</h1><p class="lede" ${t(l, "lede")}</p>` +
    `<div class="actions"><a class="btn" href="#contact" ` +
    `${t(l, "cta")}</a><a class="link" href="#process" ` +
    `${t(l, "more")}</a></div></div>` +
    `<div class="hero-foot"><ul class="legend">` +
    `<li class="salt"><i></i><span ${t(l, "legend_salt")}</span></li>` +
    `<li><i></i><span ${t(l, "legend_fresh")}</span></li></ul>` +
    `<div class="tools"><span data-status ${t(l, "status_poster")}` +
    `</span><button class="pause" type="button" data-pause hidden ` +
    `aria-pressed="false" ${t(l, "pause")}</button></div></div>` +
    `<p class="sr-only" id="field-alt" ${t(l, "field_alt")}</p></section>`;
}

const li = (l: Lang, h: string, p: string, tag = "h3"): string =>
  `<li><${tag} ${t(l, h)}</${tag}><p ${t(l, p)}</p></li>`;

function body(l: Lang): string {
  const steps = [1, 2, 3, 4].map((n) =>
    li(l, `s${n}_h`, `s${n}_p`)).join("");
  const nums = [1, 2, 3].map((n) => `<li><b ${t(l, `b${n}_n`)}</b>` +
    `<span ${t(l, `b${n}_p`)}</span></li>`).join("");
  const svcs = [1, 2, 3].map((n) =>
    `<article class="svc"><h3 ${t(l, `v${n}_h`)}</h3>` +
    `<p ${t(l, `v${n}_p`)}</p></article>`).join("");
  return `<main id="main">${hero(l)}` +
    `<section id="process"><div class="wrap"><h2 ${t(l, "process_h")}` +
    `</h2><p class="sec-p" ${t(l, "process_p")}</p>` +
    `<ol class="steps">${steps}</ol></div></section>` +
    `<section id="basis" class="basis"><div class="wrap">` +
    `<h2 ${t(l, "basis_h")}</h2><p class="sec-p" ` +
    `${t(l, "basis_p")}</p><ul class="nums">${nums}</ul></div></section>` +
    `<section id="services"><div class="wrap"><h2 ` +
    `${t(l, "services_h")}</h2><div class="svc-list">${svcs}</div>` +
    `</div></section><section id="contact" class="contact"><div ` +
    `class="wrap"><h2 ${t(l, "contact_h")}</h2><p ` +
    `${t(l, "contact_p")}</p><a class="btn" ` +
    `href="mailto:plants@nuqta.example" ${t(l, "contact_cta")}</a>` +
    `</div></section></main>` +
    `<footer><div class="wrap"><span ${t(l, "foot")}</span></div>` +
    `</footer>`;
}

// Sets language, direction, text and the mirrored poster before the
// first paint. It runs only for English pages asked for Arabic.
function swap(): string {
  const ar = JSON.stringify(DICT.ar);
  return `<script>(function(){var q=new URLSearchParams(location.search);` +
    `var ar=${ar};var en=${JSON.stringify(DICT.en)};` +
    `var d=document.documentElement,a=q.get("lang")==="ar";` +
    `var s=a?ar:en;window.__t=s;if(!a)return;` +
    `d.lang="ar";d.dir="rtl";` +
    `${ARABIC_FONTS.map((f) => `["${f}"]`).join(",")}` +
    `.forEach(function(f){var l=document.createElement("link");` +
    `l.rel="preload";l.as="font";l.type="font/woff2";` +
    `l.crossOrigin="";l.href="fonts/"+f[0];document.head.append(l)});` +
    `document.querySelectorAll("[data-t]").forEach(function(e){` +
    `e.textContent=s[e.getAttribute("data-t")]});` +
    `var m=document.querySelector('meta[name=description]');` +
    `if(m)m.content=s.desc;` +
    `var g=document.querySelector("[data-gpu-poster] g");` +
    `if(g)g.setAttribute("transform","translate(1600 0) scale(-1 1)");` +
    `var sw=document.querySelector(".lang");` +
    `if(sw){sw.lang="en";sw.setAttribute("hreflang","en");` +
    `sw.href="./"}` +
    `})()</script>`;
}

export function renderPage(l: Lang, a: Assets, prefix = ""): string {
  const inline = l === "en" ? swap() : `<script>window.__t=` +
    `${JSON.stringify(DICT[l])}</script>`;
  return `<!doctype html><html lang="${l}" dir="${DIR[l]}"><head>` +
    `${head(l, a, prefix)}</head><body>` +
    `<a class="skip" href="#main" ${t(l, "skip")}</a>${header(l, prefix)}` +
    `${body(l)}${inline}<script type="module" src="${prefix}app.js">` +
    `</script></body></html>`;
}

export function renderNotFound(l: Lang, a: Assets, prefix = ""): string {
  return `<!doctype html><html lang="${l}" dir="${DIR[l]}"><head>` +
    `${head(l, a, prefix)}</head><body><main class="nf">` +
    `<h1 ${t(l, "nf_h")}</h1><p ${t(l, "nf_p")}</p>` +
    `<a class="btn" href="${prefix || "./"}" ${t(l, "nf_cta")}</a>` +
    `</main></body></html>`;
}
