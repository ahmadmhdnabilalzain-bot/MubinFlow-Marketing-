// Static checks on dist/: links, search basics, language, scripts,
// inline style, third-party requests, SEO plumbing. Exit 1 on failure.
// With PRODUCTION=1 it also fails on any noindex or a missing SITE_URL.
import fs from "node:fs";
import path from "node:path";

const DIST = path.resolve("dist");
const PROD = process.env.PRODUCTION === "1";
const SITE = (process.env.SITE_URL ?? "").replace(/\/$/, "");
const OK_EXT = ["https://mubinflow.ae", "https://mubinflow.ae/#contact",
  "https://mubinflow.ae/ar/#contact"];
const PRODUCT = ["/sign-up", "/sign-in"];
const fails = [];
const read = (f) => fs.readFileSync(f, "utf8");
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else if (f.endsWith(".html")) files.push(f);
  }
})(DIST);
const exists = (u) => {
  const p = path.join(DIST, u.split("#")[0]);
  return fs.existsSync(p) && (fs.statSync(p).isFile()
    || fs.existsSync(path.join(p, "index.html")));
};
const pageUrl = (f) => "/" + path.relative(DIST, f)
  .replace(/index\.html$/, "");
const attr = (h, re) => (h.match(re) ?? [])[1];

function basics(h, bad) {
  if ((h.match(/<h1[ >]/g) ?? []).length !== 1) bad("not one h1");
  if (!attr(h, /<title>([^<]+)<\/title>/)) bad("no title");
  if (/<style/i.test(h) || / style="/.test(h)) bad("inline style");
  const scripts = [...h.matchAll(/<script([^>]*)>/gi)].map((m) => m[1]);
  for (const s of scripts) {
    if (/application\/ld\+json/.test(s)) continue;
    if (!/^ type="module" src="\/assets\/js\/[\w.-]+"$/.test(s))
      bad(`script not from this site: ${s}`);
  }
  if (/(Offer|Review|Rating)"/.test(h)) bad("forbidden schema type");
}

function seo(h, u, bad) {
  const desc = attr(h, /name="description" content="([^"]+)"/);
  const n = [...(desc ?? "")].length;
  if (!desc) bad("no description");
  else if (n < 70 || n > 155) bad(`description ${n} chars`);
  const robots = attr(h, /name="robots" content="([^"]+)"/);
  if (!robots) bad("no robots meta");
  else if (PROD && u !== "/404.html" && /noindex/.test(robots))
    bad("noindex in production");
  else if (!PROD && !/noindex,follow/.test(robots) && !SITE)
    bad("pre-launch build must be noindex,follow");
  if (/nofollow/.test(robots ?? "")) bad("nofollow");
  const canon = attr(h, /rel="canonical" href="([^"]*)"/);
  if (u !== "/404.html" && !canon) bad("no canonical");
  if (canon && PROD && canon !== `${SITE}${u}`) bad(`canonical ${canon}`);
  if (canon && /^\/(en|ar)\//.test(u) && !canon.endsWith(u))
    bad("canonical not self-referencing");
  if (/rel="alternate" hreflang/.test(h)) bad("hreflang in head");
  return desc;
}

function og(h, u, bad) {
  if (u === "/404.html") return;
  for (const k of ["og:title", "og:description", "og:image", "og:url",
    "og:locale"]) if (!h.includes(`property="${k}"`)) bad(`no ${k}`);
  const loc = u.startsWith("/ar/") ? "ar_AE" : "en_AE";
  if (/^\/(en|ar)\//.test(u) && !h.includes(`content="${loc}"`))
    bad("og:locale wrong");
}

function links(h, bad) {
  for (const m of h.matchAll(/href="([^"]+)"/g)) {
    const l = m[1];
    if (l.startsWith("#") || PRODUCT.includes(l)) continue;
    if (l.startsWith("http")) {
      if (!OK_EXT.includes(l) && !(SITE && l.startsWith(SITE)))
        bad(`ext ${l}`);
    } else if (!exists(l)) bad(`broken ${l}`);
  }
  if (/src="https?:/.test(h)) bad("third-party src");
}

const seen = new Map();
for (const f of files) {
  const h = read(f), u = pageUrl(f);
  const bad = (m) => fails.push(`${u}: ${m}`);
  basics(h, bad);
  const d = seo(h, u, bad);
  og(h, u, bad);
  links(h, bad);
  if (d) { if (seen.has(d)) bad(`description repeats ${seen.get(d)}`);
    seen.set(d, u); }
  const lang = u.startsWith("/ar/") ? "ar" : u.startsWith("/en/") ? "en" : "";
  const dir = lang === "ar" ? "rtl" : "ltr";
  if (lang && !h.includes(`lang="${lang}" dir="${dir}"`))
    bad("lang or dir wrong");
  if (lang && !exists(u.replace(`/${lang}/`,
    `/${lang === "en" ? "ar" : "en"}/`))) bad("no twin page");
}

function plumbing() {
  if (PROD && !SITE) fails.push("PRODUCTION needs SITE_URL");
  if (!fs.existsSync(path.join(DIST, "404.html")))
    fails.push("no 404.html");
  else if (!/noindex/.test(read(path.join(DIST, "404.html"))))
    fails.push("404 is not noindex");
  if (!SITE) return;
  const map = path.join(DIST, "sitemap.xml");
  const rob = path.join(DIST, "robots.txt");
  if (!fs.existsSync(map)) fails.push("no sitemap.xml");
  else if (!read(map).includes("xhtml:link")) fails.push("no alternates");
  if (!fs.existsSync(rob)) fails.push("no robots.txt");
  else {
    const r = read(rob);
    if (/Disallow:\s*\S/.test(r)) fails.push("robots has Disallow");
    if (!r.includes(`Sitemap: ${SITE}/sitemap.xml`)) fails.push("no Sitemap");
  }
  const home = read(path.join(DIST, "en/index.html"));
  if (!home.includes("application/ld+json")) fails.push("no JSON-LD");
}
plumbing();
console.log(`${files.length} pages checked`);
if (fails.length) { console.log(fails.join("\n")); process.exit(1); }
console.log("all static checks pass");
