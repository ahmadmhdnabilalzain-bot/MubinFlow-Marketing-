// Writes index.html (English) and ar/index.html (Arabic) from the
// client's source lines and our copy. Run: node tools/render-pages.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { SOURCE } from "../src/source.js";
import { COPY, ORDER, LIVE } from "../src/copy.js";
import { sections, footer } from "./parts.mjs";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function head(lang, c, base) {
  const other = lang === "en" ? "ar" : "en";
  const url = (l) => `https://mubinflow.ae/${l === "ar" ? "ar/" : ""}`;
  return `<!doctype html>
<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.title)}</title>
<meta name="description" content="${esc(c.description)}">
<meta name="color-scheme" content="dark light">
<link rel="canonical" href="${url(lang)}">
<link rel="alternate" hreflang="en" href="${url("en")}">
<link rel="alternate" hreflang="ar" href="${url("ar")}">
<link rel="alternate" hreflang="x-default" href="${url("en")}">
<link rel="icon" href="${base}brand/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}brand/app-icon-180.png">
<link rel="preload" as="image" href="${base}posters/hero-${lang}.webp"
  media="(max-width: 700px)" fetchpriority="high">
<script type="module" src="${base}src/main.js"></script>
</head>`;
}

function page(lang) {
  const c = COPY[lang], s = SOURCE[lang], base = "/";
  const rail = ORDER.map((id, i) => {
    const name = s.sectors[id].name;
    const n = esc(name);
    return LIVE[id]
      ? `<li><a href="#${id}" data-station="${i}"><span>${n}</span></a></li>`
      : `<li data-station="${i}" class="soon"><span>${n}</span>`
        + `<small>${esc(c.soon)}</small></li>`;
  }).join("\n      ");
  return `${head(lang, c, base)}
<body data-lang="${lang}">
<a class="skip" href="#main">${esc(c.skip)}</a>
<canvas id="stage" aria-hidden="true"></canvas>
<div class="poster" aria-hidden="true"></div>
<header class="bar">
  <a class="mark" href="${lang === "ar" ? "/ar/" : "/"}" lang="en"
    aria-label="MubinFlow">
    <img src="${base}brand/mubinflow-wordmark-paper.svg" alt="MubinFlow"
      width="172" height="24"></a>
  <a class="lang" lang="${lang === "en" ? "ar" : "en"}"
    href="${lang === "en" ? "/ar/" : "/"}"
    hreflang="${lang === "en" ? "ar" : "en"}">${esc(s.nav.other)}</a>
</header>
<main id="main">
${sections(lang, c, s, rail, esc)}
</main>
${footer(lang, c, s, esc, SOURCE.social)}
<p class="sr" role="note">${esc(c.scene)}</p>
</body>
</html>
`;
}

mkdirSync("ar", { recursive: true });
// Lines stay within 80 columns: break at spaces (HTML collapses them).
function wrap(html) {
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

writeFileSync("index.html", wrap(page("en")));
writeFileSync("ar/index.html", wrap(page("ar")));
console.log("pages written");
