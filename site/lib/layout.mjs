import fs from "node:fs";
import { esc, url, SIGN_UP, SIGN_IN, FAMILY } from "./html.mjs";
import { companyLine } from "../content/company-line.mjs";

const svg = (f) => fs.readFileSync(new URL(`../public/brand/${f}`,
  import.meta.url), "utf8").replace(/ role="img" aria-label="[^"]*"/, "");
const INK = svg("mubinflow-wordmark-ink.svg");
const PAPER = svg("mubinflow-wordmark-paper.svg");
const SITE = process.env.SITE_URL ?? "";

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
  const sheet = NAV.map((k) => link(k).replace("item", "")).join("")
    + `<a href="${SIGN_IN}">${esc(c.signin)}</a>`;
  return `<nav class="main" aria-label="${esc(c.menu)}"><ul>`
    + NAV.map((k) => `<li>${link(k)}</li>`).join("") + `</ul>`
    + `<a class="item si" href="${SIGN_IN}">${esc(c.signin)}</a>`
    + `<details class="menu"><summary>${esc(c.menu)}</summary>`
    + `<div class="sheet">${sheet}</div></details></nav>`
    + `<a class="btn hdr-cta" href="${SIGN_UP}" `
    + `aria-label="${esc(c.hero.start)}">${esc(c.start)}</a>`;
}

function header(c, page) {
  const other = c.lang === "en" ? "ar" : "en";
  const sw = `<a class="item" lang="${other}" hreflang="${other}" `
    + `href="${url(other, page)}">${esc(c.otherName)}</a>`;
  return `${family(c)}<header class="top band-ink"><div class="wrap">`
    + `${wordmark(c)}${nav(c, page).replace("</nav>", `${sw}</nav>`)}`
    + `</div></header>`;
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
    + `<li><a href="${SIGN_UP}">${esc(c.start)}</a></li>`
    + `<li><a href="${SIGN_IN}">${esc(c.signin)}</a></li></ul></div>`
    + `</div><p class="foot-note">${esc(f.note)}</p>`
    + `<p class="foot-co">${esc(l.made)}<br>${esc(l.licence)}<br>`
    + `${esc(l.copyright)}</p></div></footer>`;
}

const alt = (l, page, host) => `<link rel="alternate" hreflang="${l}" `
  + `href="${host}${url(l, page)}">`;

/** A whole page: head, header, main, footer. No script at all. */
export function shell(c, page, title, desc, main, preload) {
  const host = SITE;
  return `<!doctype html><html lang="${c.lang}" dir="${c.dir}"><head>`
    + `<meta charset="utf-8"><meta name="viewport" `
    + `content="width=device-width,initial-scale=1">`
    + `<title>${esc(title)} · ${esc(c.name)}</title>`
    + `<meta name="description" content="${esc(desc)}">`
    + `<meta name="robots" content="noindex,nofollow">`
    + `<meta name="theme-color" content="#10151c">`
    + `<link rel="icon" href="/assets/brand/favicon.svg">`
    + `<link rel="apple-touch-icon" href="/assets/brand/app-icon-180.png">`
    + `<link rel="preload" as="font" type="font/woff2" crossorigin `
    + `href="/assets/fonts/${preload}-600.woff2">`
    + `<link rel="stylesheet" href="/assets/site.css">`
    + alt("en", page, host) + alt("ar", page, host)
    + `<link rel="alternate" hreflang="x-default" href="${host}/">`
    + `</head><body><a class="skip" href="#main">${esc(c.skip)}</a>`
    + `${header(c, page)}<main id="main">${main}</main>${footer(c)}`
    + `</body></html>`;
}
