// Draws the two share images (1200 x 630) into public/. Needs a built
// dist/ (for the fonts) and playwright-core (PW_CORE path).
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)(
  process.env.PW_CORE ?? "playwright-core");
const fonts = path.resolve("dist/assets/fonts");
const mark = fs.readFileSync("public/brand/mubinflow-wordmark-paper.svg",
  "utf8").replace(/ role="img" aria-label="[^"]*"/, "");
const T = {
  en: { dir: "ltr", sector: "Marketing",
    h: "The agents do the work. You press approve.",
    s: "AI marketing for UAE businesses" },
  ar: { dir: "rtl", sector: "التسويق",
    h: "الوكلاء ينفّذون العمل، وعليك الموافقة.",
    s: "تسويق بالذكاء الاصطناعي لشركات الإمارات" } };
const face = (n, w, f, r) => `@font-face{font-family:P;font-weight:${w};`
  + `src:url(file://${fonts}/${f}-${w}.woff2);unicode-range:${r}}`;
const css = face("l", 600, "latin", "U+0000-00FF,U+2000-206F")
  + face("a", 600, "arabic", "U+0600-06FF,U+FB50-FEFC,U+200C-200E");
const page = (t) => `<style>${css}body{margin:0;width:1200px;height:630px;`
  + `background:#10151c;color:#f4f6f8;font:600 40px P,sans-serif;`
  + `display:flex;flex-direction:column;justify-content:space-between;`
  + `padding:72px;box-sizing:border-box}.m{display:flex;gap:16px;`
  + `align-items:center}.m svg{height:44px;width:auto}`
  + `.m small{font-size:28px;color:#c9ccd1}h1{font-size:76px;margin:0;`
  + `line-height:1.2;max-width:960px;font-weight:600}`
  + `p{margin:24px 0 0;font-size:34px;color:#c9ccd1;font-weight:600}`
  + `.b{width:160px;height:8px;background:#4fbfa3;border-radius:4px}</style>`
  + `<body dir="${t.dir}"><div class="m">${mark}<small>${t.sector}`
  + `</small></div><div><h1>${t.h}</h1><p>${t.s}</p></div>`
  + `<div class="b"></div></body>`;
const browser = await chromium.launch({ executablePath:
  "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [l, t] of Object.entries(T)) {
  await p.setContent(page(t), { waitUntil: "load" });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `public/og-${l}.png` });
}
await browser.close();
