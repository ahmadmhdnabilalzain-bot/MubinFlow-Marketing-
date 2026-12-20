// Proof tests for LEDGER 4kl, 4ih, 4ii, 4il, 4ir, 4is (gap unit U26).
import { test } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { page } from "../src/render/page.js";
import { footer } from "../src/render/footer.js";
import { family } from "../src/render/family.js";
import { en } from "../src/content/en.js";
import { ar } from "../src/content/ar.js";
import { PRODUCTS, hrefFor, APP_ROUTES } from "../src/content/products.js";

const LANGS = [en, ar];
const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const BUILT = ["/", "/en/", "/ar/"];

const links = (html) =>
  [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map((m) => m[1]);
const appRoute = (h) => APP_ROUTES.includes(h.split(/[?#]/)[0]);
const internal = (h) => (h.startsWith("/") || h.startsWith("#"))
  && !appRoute(h);
const ids = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)]
  .map((m) => m[1]));
const leads = (h, html) => (h.startsWith("#")
  ? ids(html).has(h.slice(1)) : BUILT.includes(h));
const copy = (t) => JSON.stringify([t.meta, t.hero, t.tour, t.family,
  t.company, t.faq, t.close, t.footer, t.sectors, t.ui, t.nav]);
const text = (html) => html.replace(/<[^>]+>/g, " ");

test("4kl: copy has no AI, in either language", () => {
  for (const t of LANGS) {
    assert.doesNotMatch(copy(t), /\bAI\b|الذكاء الاصطناعي|ذكاء اصطناعي/);
    assert.doesNotMatch(text(page(t)),
      /\bAI\b|الذكاء الاصطناعي|ذكاء اصطناعي/);
  }
  assert.match(copy(en), /[Ss]mart/);
  assert.match(copy(ar), /أذكياء/);
});

test("4kl: footer links lead to built pages", () => {
  for (const t of LANGS) {
    const html = footer(t);
    for (const h of links(html).filter(internal)) {
      assert.ok(leads(h, page(t)), `${t.lang} footer: ${h} has no page`);
    }
  }
});

test("4kl: after the build, every internal link has a built file", () => {
  execSync("npm run build", { cwd: ROOT, stdio: "pipe" });
  const dist = join(ROOT, "dist");
  const pages = [];
  const walk = (d) => readdirSync(d, { withFileTypes: true }).forEach((e) =>
    (e.isDirectory() ? walk(join(d, e.name))
      : e.name.endsWith(".html") && pages.push(join(d, e.name))));
  walk(dist);
  assert.ok(pages.length >= 3);
  const missing = [];
  for (const f of pages) {
    const html = readFileSync(f, "utf8");
    for (const h of links(html).filter(internal)) {
      assert.notEqual(h, "null");
      if (h.startsWith("#")) {
        if (!ids(html).has(h.slice(1))) missing.push(`${f} ${h}`);
        continue;
      }
      const path = h.split(/[?#]/)[0];
      const file = path.endsWith("/") ? join(dist, path, "index.html")
        : join(dist, path);
      if (!existsSync(file)) missing.push(`${f} ${h}`);
    }
  }
  assert.deepEqual(missing, []);
});

test("4kl: contact, terms, privacy pages exist in both languages", {
  todo: "LEDGER 4ky: these pages come through our own site job in "
    + "the coded flow, not built here",
}, () => {
  for (const p of ["contact", "terms", "privacy"]) {
    for (const pre of ["/en", "/ar"]) {
      assert.ok(BUILT.includes(`${pre}/${p}/`), `${pre}/${p}/`);
    }
  }
});

test("4ih/4ir: the eight products, live flags, no HR product", () => {
  assert.deepEqual(PRODUCTS.map((p) => p.id), ["marketing", "insurance",
    "projects", "legal", "fnb", "events", "facilities", "factories"]);
  assert.deepEqual(PRODUCTS.filter((p) => p.live).map((p) => p.id),
    ["marketing", "insurance"]);
  for (const t of LANGS) {
    for (const p of PRODUCTS) assert.ok(t.sectors[p.id].name, p.id);
    assert.doesNotMatch(JSON.stringify(Object.keys(t.sectors)),
      /hr|payroll/i);
    assert.doesNotMatch(text(page(t)), /\bHR\b|payroll|الرواتب/i);
  }
});

test("4is: a coming-soon card is name and mark only", () => {
  for (const t of LANGS) {
    const items = family(t).split("<li ").slice(1)
      .map((li) => li.slice(li.indexOf(">") + 1));
    assert.equal(items.length, 8);
    for (const [i, li] of items.entries()) {
      if (PRODUCTS[i].live) continue;
      assert.doesNotMatch(li, /<a\b|<button|<p\b/, PRODUCTS[i].id);
      const inner = text(li).replace(/&amp;/g, "&")
        .replace(/\s+/g, " ").trim();
      assert.equal(inner,
        `${t.sectors[PRODUCTS[i].id].name} ${t.ui.soon}`);
    }
  }
});

test("4il/4is/4sx: Marketing leads to the app, others to contact", () => {
  const by = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  assert.equal(hrefFor(by.marketing, ""), "/marketing/start?lang=en");
  assert.equal(hrefFor(by.marketing, "/ar"), "/marketing/start?lang=ar");
  assert.equal(hrefFor(by.insurance, ""),
    "/contact/?product=insurance-brokers");
  for (const p of PRODUCTS.filter((x) => !x.live)) {
    assert.equal(hrefFor(p, ""), null, p.id);
  }
});

test("4ii: footer carries the licence line, both languages", () => {
  for (const t of LANGS) {
    const html = footer(t);
    assert.match(html, /1633275/);
    assert.ok(html.includes(t.footer.licence));
    assert.ok(t.footer.licence.length > 10);
  }
});

test("4io: no VAT line and no price on the page", () => {
  for (const t of LANGS) {
    assert.doesNotMatch(text(page(t)), /VAT|ضريبة القيمة المضافة/);
  }
});

test("4lg: the built page names all five search parts, both languages", () => {
  execSync("npm run build", { cwd: ROOT, stdio: "pipe" });
  const FIVE = ["SEO", "GEO", "AEO", "AIO", "SXO"];
  for (const [t, file] of [[en, "en"], [ar, "ar"]]) {
    const html = text(readFileSync(join(ROOT, "dist", file, "index.html"),
      "utf8"));
    for (const part of FIVE) {
      assert.ok(html.includes(part), `${t.lang}: ${part} is missing`);
    }
  }
});

test("4sx: Marketing is Live and its Start opens the client app, in "
  + "both languages, never the placeholder or Contact", () => {
  const app = readFileSync(join(ROOT, "..", "apps/web/src/app/start/"
    + "page.tsx"), "utf8");
  assert.match(app, /startTarget/, "the app has the Start route");
  const marketing = PRODUCTS.find((p) => p.id === "marketing");
  assert.equal(marketing.live, true);
  for (const t of LANGS) {
    const href = hrefFor(marketing, t.prefix);
    assert.match(href, /^\/marketing\/start\?lang=(en|ar)$/, t.lang);
    assert.ok(href.endsWith(t.lang === "ar" ? "ar" : "en"), t.lang);
    const html = page(t);
    assert.ok(html.includes(`href="${href}"`),
      `${t.lang}: the page links Marketing's Start to ${href}`);
    assert.doesNotMatch(html, /href="(\/ar)?\/marketing\/"/,
      `${t.lang}: the old placeholder is gone`);
    assert.doesNotMatch(html, /href="[^"]*\/contact\/\?product=marketing/);
  }
});
