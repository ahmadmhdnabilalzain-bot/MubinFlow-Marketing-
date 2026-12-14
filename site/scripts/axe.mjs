// WCAG 2.2 A and AA scan with axe-core on every page, both languages,
// phone and desktop width. Needs AXE (path to axe.min.js).
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE ?? "playwright-core");
const src = fs.readFileSync(process.env.AXE, "utf8");
const BASE = process.env.BASE ?? "http://localhost:4173";
const PAGES = ["", "services/", "how-it-works/", "about/", "contact/",
  "terms/", "privacy/"];
const browser = await chromium.launch({ executablePath:
  process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
let n = 0, bad = 0;
for (const w of [375, 1280]) for (const lang of ["en", "ar"]) {
  const page = await (await browser.newContext({ viewport: { width: w,
    height: 800 }, reducedMotion: "reduce" })).newPage();
  for (const p of PAGES) {
    await page.goto(`${BASE}/${lang}/${p}`, { waitUntil: "networkidle" });
    await page.evaluate(src);
    const r = await page.evaluate(() => axe.run(document, { runOnly:
      ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] }));
    n++;
    for (const v of r.violations) { bad++;
      console.log(`${lang} ${w} /${p} ${v.id} (${v.impact}) `
        + `${v.nodes.length} node(s): ${v.help}`); }
  }
}
await browser.close();
console.log(`${n} runs, ${bad} violations`);
