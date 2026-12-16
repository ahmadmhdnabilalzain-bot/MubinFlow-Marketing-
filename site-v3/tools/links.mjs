// Live click-through: every internal link on every page, English and
// Arabic, must answer 200; the contact form must preselect and thank.
// node tools/links.mjs <base-url>
import { chromium } from
  "../../packages/site-check/node_modules/playwright-core/index.mjs";

const base = process.argv[2];
const paths = ["", "about/", "marketing/", "contact/", "privacy/", "terms/"];
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const seen = new Map();
let bad = 0;

for (const lang of ["", "ar/"]) {
  for (const p of paths) {
    const url = `${base}/${lang}${p}`;
    const r = await page.goto(url, { waitUntil: "load" });
    const links = await page.$$eval("a[href]", (as) => as.map((a) =>
      a.href).filter((h) => h.startsWith(location.origin)));
    if (r.status() !== 200) { bad++; console.log("FAIL page", url); }
    for (const h of new Set(links)) {
      const key = h.split("#")[0];
      if (seen.has(key)) continue;
      const q = await ctx.request.get(key);
      seen.set(key, q.status());
      if (q.status() !== 200) { bad++; console.log("FAIL", q.status(), key); }
    }
  }
}
console.log(`checked ${seen.size} internal links`);

for (const [lang, want] of [["", "insurance"], ["ar/", "marketing"]]) {
  await page.goto(`${base}/${lang}contact/?sector=${want}`);
  if (await page.isVisible(".thanks")) {
    bad++; console.log("FAIL thanks shown before submit", lang);
  }
  const v = await page.inputValue("#sector");
  if (v !== want) { bad++; console.log("FAIL preselect", lang, v); }
  await page.fill("#name", "Test"); await page.fill("#company", "Test Co");
  await page.fill("#email", "test@example.com");
  await page.fill("#message", "Hello"); await page.check("#consent");
  await page.click("button[type=submit]");
  const shown = await page.isVisible(".thanks");
  if (!shown || await page.isVisible("form.contact")) {
    bad++; console.log("FAIL thanks", lang);
  }
  await page.goto(`${base}/${lang}contact/`);
  await page.click("button[type=submit]");
  if (!(await page.isVisible(".form-error"))) {
    bad++; console.log("FAIL error shown", lang);
  }
}
await b.close();
console.log(bad ? `FAILED (${bad})` : "PASS: no 404, form works");
process.exit(bad ? 1 : 0);
