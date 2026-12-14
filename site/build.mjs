// Builds the static site into dist/. No framework, no client script.
import fs from "node:fs";
import path from "node:path";
import { en } from "./content/en.mjs";
import { ar } from "./content/ar.mjs";
import { PATHS, SITE, PRODUCTION, INDEXABLE, esc, url }
  from "./lib/html.mjs";
import { shell } from "./lib/layout.mjs";
import * as P from "./lib/pages.mjs";

const OUT = path.resolve("dist");
const write = (rel, text) => {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
};

const BODY = { home: (c) => P.home(c), services: (c) => P.services(c),
  how: (c) => P.how(c), about: (c) => P.about(c),
  contact: (c) => P.contact(c), terms: (c) => P.legal(c, "terms"),
  privacy: (c) => P.legal(c, "privacy") };

function meta(c, page) {
  if (page === "home") return [c.seoTitle, c.seoDesc];
  const t = c[page];
  return [t.title, t.desc];
}

function pages(c) {
  const font = c.lang === "ar" ? "arabic" : "latin";
  for (const page of Object.keys(PATHS)) {
    const [title, desc] = meta(c, page);
    write(`${c.lang}/${PATHS[page]}index.html`,
      shell(c, page, title, desc, BODY[page](c), font));
  }
}

const head = (title, desc, extra = "") => `<!doctype html>`
  + `<html lang="en"><head><meta charset="utf-8"><meta name="viewport" `
  + `content="width=device-width,initial-scale=1"><title>${esc(title)}`
  + `</title><meta name="description" content="${esc(desc)}">`
  + `<meta name="robots" content="${INDEXABLE ? "index,follow"
    : "noindex,follow"}"><link rel="icon" `
  + `href="/assets/brand/favicon.svg"><link rel="stylesheet" `
  + `href="/assets/site.css">${extra}</head>`;

function chooser() {
  const a = (c) => `<a class="btn" href="/${c.lang}/" lang="${c.lang}">`
    + `${c.langName}</a>`;
  const title = "MubinFlow - Marketing · English · العربية";
  const desc = "Choose English or Arabic. MubinFlow - Marketing is AI "
    + "marketing for UAE businesses, and you approve every piece.";
  const og = (k, v) => `<meta property="${k}" content="${esc(v)}">`;
  write("index.html", head(title, desc,
    `<link rel="canonical" href="${SITE}/">` + og("og:title", title)
    + og("og:description", desc) + og("og:url", `${SITE}/`)
    + og("og:locale", "en_AE") + og("og:type", "website")
    + og("og:image", `${SITE}/assets/og-en.png`))
    + `<body><main class="chooser" id="main"><div><h1>${en.name}</h1>`
    + `<div class="cta-row">${a(en)}${a(ar)}</div></div></main></body>`
    + `</html>`);
}

/** 404: always noindex, whatever the launch flag says. */
function notFound() {
  const link = (c) => `<a class="btn" href="/${c.lang}/" `
    + `lang="${c.lang}">${c.nf.home}</a>`;
  write("404.html", head("Page not found · MubinFlow - Marketing",
    "This page does not exist. Go to the home page of MubinFlow - "
    + "Marketing, AI marketing for UAE businesses.")
    .replace(/content="(no)?index,follow"/, 'content="noindex,follow"')
    + `<body><main class="chooser" id="main"><div><h1>${en.nf.h}</h1>`
    + `<p lang="ar" dir="rtl">${ar.nf.h}</p><div class="cta-row">`
    + `${link(en)}${link(ar)}</div></div></main></body></html>`);
}

/** sitemap.xml carries the only hreflang annotations (one method). */
function sitemap() {
  const alt = (page) => ["en", "ar"].map((l) => `<xhtml:link rel="alternate"`
    + ` hreflang="${l}" href="${SITE}${url(l, page)}"/>`).join("")
    + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`;
  const entry = (loc, page) => `<url><loc>${SITE}${loc}</loc>${alt(page)}`
    + `</url>`;
  const urls = Object.keys(PATHS).flatMap((p) => ["en", "ar"]
    .map((l) => entry(url(l, p), p))).concat(entry("/", "home"));
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n`
    + `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" `
    + `xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join("")}`
    + `</urlset>\n`);
  write("robots.txt", `User-agent: *\nAllow: /\n\n`
    + `Sitemap: ${SITE}/sitemap.xml\n`);
}

function assets() {
  const css = fs.readdirSync("css").sort().map((f) =>
    fs.readFileSync(path.join("css", f), "utf8")).join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s*\n\s*/g, "");
  write("assets/site.css", css);
  for (const d of ["brand", "js"]) {
    if (fs.existsSync(`public/${d}`)) fs.cpSync(`public/${d}`,
      path.join(OUT, `assets/${d}`), { recursive: true });
  }
  for (const f of fs.readdirSync("public").filter((x) => /\.(png|txt)$|^_/
    .test(x))) fs.cpSync(`public/${f}`, path.join(OUT, f.startsWith("og-")
    ? `assets/${f}` : f));
  const fonts = "node_modules/@fontsource";
  const copy = (pkg, set, w, name) => fs.cpSync(
    `${fonts}/${pkg}/files/${pkg}-${set}-${w}-normal.woff2`,
    path.join(OUT, `assets/fonts/${name}-${w}.woff2`));
  for (const w of [400, 600]) {
    copy("ibm-plex-sans", "latin", w, "latin");
    copy("ibm-plex-sans-arabic", "arabic", w, "arabic");
  }
}

if (PRODUCTION && !SITE) {
  throw new Error("PRODUCTION=1 needs SITE_URL, e.g. https://example.ae");
}
fs.rmSync(OUT, { recursive: true, force: true });
pages(en); pages(ar); chooser(); notFound(); assets();
if (SITE) sitemap();
console.log("built", OUT);
