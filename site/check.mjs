// Static checks on dist/: links, search basics, language, no script,
// no inline style, no third-party request. Exit 1 on any failure.
import fs from "node:fs";
import path from "node:path";

const DIST = path.resolve("dist");
const EXTERNAL_OK = ["https://mubinflow.ae"];
const PRODUCT = ["/sign-up", "/sign-in"];
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else if (f.endsWith(".html")) files.push(f);
  }
})(DIST);

const fails = [];
const exists = (u) => {
  const p = path.join(DIST, u.split("#")[0]);
  return fs.existsSync(p) && (fs.statSync(p).isFile()
    || fs.existsSync(path.join(p, "index.html")));
};
const pageUrl = (f) => "/" + path.relative(DIST, f)
  .replace(/index\.html$/, "");

for (const f of files) {
  const h = fs.readFileSync(f, "utf8"), u = pageUrl(f);
  const bad = (m) => fails.push(`${u}: ${m}`);
  if ((h.match(/<h1[ >]/g) ?? []).length !== 1) bad("not one h1");
  if (!/<title>[^<]+<\/title>/.test(h)) bad("no title");
  if (!/name="description" content="[^"]+"/.test(h)) bad("no description");
  if (!/name="robots" content="noindex/.test(h)) bad("no noindex");
  if (/<script/i.test(h)) bad("script present");
  if (/ style="/.test(h) || /<style/.test(h)) bad("inline style");
  if (/(src|href)="https?:/.test(h.replace(/href="https:\/\/mubinflow\.ae"/g,
    ""))) bad("third-party reference");
  const lang = u.startsWith("/ar/") ? "ar" : u.startsWith("/en/") ? "en" : "";
  const dir = lang === "ar" ? "rtl" : "ltr";
  if (lang && !h.includes(`lang="${lang}" dir="${dir}"`))
    bad("lang or dir wrong");
  for (const m of h.matchAll(/href="([^"]+)"/g)) {
    const l = m[1];
    if (l.startsWith("#") || PRODUCT.includes(l)) continue;
    if (l.startsWith("http")) { if (!EXTERNAL_OK.includes(l)) bad(`ext ${l}`);
      continue; }
    if (!exists(l)) bad(`broken ${l}`);
  }
  for (const m of h.matchAll(/hreflang="(en|ar)" href="([^"]*)"/g))
    if (!exists(m[2])) bad(`hreflang ${m[2]} missing`);
  if (lang) {
    const other = u.replace(`/${lang}/`, `/${lang === "en" ? "ar" : "en"}/`);
    if (!exists(other)) bad("no twin page");
  }
}
console.log(`${files.length} pages checked`);
if (fails.length) { console.log(fails.join("\n")); process.exit(1); }
console.log("all static checks pass");
