import fs from "node:fs";
import { esc, url, SIGN_UP, SIGN_IN, FAMILY, SITE, INDEXABLE }
  from "./html.mjs";
import { companyLine } from "../content/company-line.mjs";
import { social } from "../content/social.mjs";

const svg = (f) => fs.readFileSync(new URL(`../public/brand/${f}`,
  import.meta.url), "utf8").replace(/ role="img" aria-label="[^"]*"/, "");
const INK = svg("mubinflow-wordmark-ink.svg");
const PAPER = svg("mubinflow-wordmark-paper.svg");

const NAV = ["services", "how", "about", "contact"];

function wordmark(c) {
  return `<a class="logo" href="${url(c.lang, "home")}" `
    + `aria-label="${esc(c.name)}"><span class="w-ink">${INK}</span>`
    + `<span class="w-paper">${PAPER}</span>`
    + `<small>${esc(c.sector)}</small></a>`;
}

function family(c) {
  const f = c.family;
  const li = (it) => `<li><a href="${FAMILY}" rel="noopener"><span>`
    + `${esc(it.n)}</span><em class="${it.live ? "live" : "soon"}">`
    + `${esc(it.live ? f.live : f.soon)}</em></a></li>`;
  return `<nav class="family" aria-label="${esc(f.label)}">`
    + `<div class="wrap"><span>`
    + `${esc(f.label)}</span><details class="fam"><summary>`
    + `${esc(f.all)}</summary><ul class="fam-list">${f.items.map(li)
      .join("")}</ul></details></div></nav>`;
}

function nav(c, page) {
  const link = (k) => `<a class="item" href="${url(c.lang, k)}"`
    + `${k === page ? ' aria-current="page"' : ""}>${esc(c.nav[k])}</a>`;
  const plain = (k) => link(k).replace("item", "");
  const other = c.lang === "en" ? "ar" : "en";
  const sw = (cls) => `<a class="${cls}" lang="${other}" `
    + `hreflang="${other}" href="${url(other, page)}">`
    + `${esc(c.otherName)}</a>`;
  const sheet = NAV.map(plain).join("")
    + `<a href="${SIGN_IN}">${esc(c.signin)}</a>`
    + `<a class="sheet-go" href="${SIGN_UP}">${esc(c.hero.start)}</a>`
    + sw("sheet-lang");
  return `<nav class="main" aria-label="${esc(c.menu)}"><ul>`
    + NAV.map((k) => `<li>${link(k)}</li>`).join("") + `</ul>`
    + `<a class="item si" href="${SIGN_IN}">${esc(c.signin)}</a>`
    + sw("item lang-inline")
    + `<details class="menu"><summary>${esc(c.menu)}</summary>`
    + `<div class="sheet">${sheet}</div></details></nav>`
    + `<a class="btn hdr-cta" href="${SIGN_UP}">${esc(c.start)}`
    + `<span class="vh">${esc(c.hero.start.slice(c.start.length))}`
    + `</span></a>`;
}

function header(c, page) {
  return `${family(c)}<header class="top band-ink"><div class="wrap">`
    + `${wordmark(c)}${nav(c, page)}</div></header>`;
}

function footer(c) {
  const f = c.foot, l = companyLine[c.lang];
  const li = (k) => `<li><a href="${url(c.lang, k)}">${esc(c.nav[k]
    ?? f[k])}</a></li>`;
  return `<footer class="foot"><div class="wrap"><div class="foot-grid">`
    + `<div>${wordmark(c)}<p>${esc(f.tag)}</p></div>`
    + `<div><h3>${esc(f.pages)}</h3><ul>${NAV.map(li).join("")}</ul>`
    + `</div><div><h3>${esc(f.legal)}</h3><ul>${["terms", "privacy"]
      .map(li).join("")}</ul></div><div><h3>${esc(f.account)}</h3><ul>`
    + `<li><a href="${SIGN_UP}">${esc(c.hero.start)}</a></li>`
    + `<li><a href="${SIGN_IN}">${esc(c.signin)}</a></li></ul></div>`
    + `</div><p class="foot-note">${esc(f.note)}</p>`
    + `<p class="foot-co">${esc(l.made)}<br>${esc(l.licence)}<br>`
    + `${esc(l.copyright)}</p></div></footer>`;
}

const abs = (p) => `${SITE}${p}`;
const robots = INDEXABLE ? "index,follow,max-image-preview:large"
  : "noindex,follow";
const clientJs = fs.existsSync(new URL("../public/js/main.js",
  import.meta.url));

function seo(c, page, title, desc) {
  const self = abs(url(c.lang, page)), other = c.lang === "en" ? "ar" : "en";
  const og = (k, v) => `<meta property="${k}" content="${esc(v)}">`;
  const loc = (l) => (l === "ar" ? "ar_AE" : "en_AE");
  const img = abs(`/assets/og-${c.lang}.png`);
  return `<link rel="canonical" href="${self}">`
    + og("og:type", "website") + og("og:site_name", c.name)
    + og("og:title", title) + og("og:description", desc)
    + og("og:url", self) + og("og:locale", loc(c.lang))
    + og("og:locale:alternate", loc(other)) + og("og:image", img)
    + og("og:image:width", "1200") + og("og:image:height", "630")
    + og("og:image:alt", c.og.alt)
    + `<meta name="twitter:card" content="summary_large_image">`
    + `<meta name="twitter:title" content="${esc(title)}">`
    + `<meta name="twitter:description" content="${esc(desc)}">`
    + `<meta name="twitter:image" content="${esc(img)}">`;
}

export function orgJson(c) {
  if (!SITE) return "";
  const data = { "@context": "https://schema.org",
    "@type": "Organization", name: c.name, url: abs(url(c.lang, "home")),
    logo: abs("/assets/brand/app-icon-180.png"),
    description: c.og.org, areaServed: "AE",
    parentOrganization: { "@type": "Organization",
      name: "QuotesDone Technologies", address: {
        "@type": "PostalAddress", addressLocality: "Dubai",
        addressCountry: "AE" } },
    sameAs: [FAMILY, ...social.map((x) => x.url)] };
  return `<script type="application/ld+json">`
    + `${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
}

/** A whole page: head, header, main, footer. Scripts are optional and
 * only ever from this site (`/assets/js/main.js`), never inline. */
export function shell(c, page, title, desc, main, preload) {
  const fullTitle = page === "home" ? title : `${title} · ${c.name}`;
  return `<!doctype html><html lang="${c.lang}" dir="${c.dir}"><head>`
    + `<meta charset="utf-8"><meta name="viewport" `
    + `content="width=device-width,initial-scale=1">`
    + `<title>${esc(fullTitle)}</title>`
    + `<meta name="description" content="${esc(desc)}">`
    + `<meta name="robots" content="${robots}">`
    + `<meta name="theme-color" content="#10151c">`
    + `<link rel="icon" href="/assets/brand/favicon.svg">`
    + `<link rel="apple-touch-icon" href="/assets/brand/app-icon-180.png">`
    + `<link rel="preload" as="font" type="font/woff2" crossorigin `
    + `href="/assets/fonts/${preload}-600.woff2">`
    + `<link rel="stylesheet" href="/assets/site.css">`
    + seo(c, page, fullTitle, desc) + (page === "home" ? orgJson(c) : "")
    + `</head><body><a class="skip" href="#main">${esc(c.skip)}</a>`
    + `${header(c, page)}<main id="main">${main}</main>${footer(c)}`
    + (clientJs ? `<script type="module" src="/assets/js/main.js"></script>`
      : "") + `</body></html>`;
}
