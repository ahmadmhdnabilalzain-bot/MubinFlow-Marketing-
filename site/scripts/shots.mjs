// Screenshots at the eight widths, English and Arabic, and the
// overflow check. Needs a running preview and playwright-core.
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE
  ?? "playwright-core");
const BASE = process.env.BASE ?? "http://localhost:4173";
const OUT = process.argv[2] ?? "shots";
const W = [320, 375, 414, 768, 1024, 1280, 1440, 1920];
const PAGES = ["", "services/", "how-it-works/", "about/", "contact/",
  "terms/", "privacy/"];
const name = (p) => p === "" ? "home" : p.replace("/", "");

const browser = await chromium.launch({ executablePath:
  process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const report = [];
for (const lang of ["en", "ar"]) for (const w of W) {
  const ctx = await browser.newContext({ viewport: { width: w,
    height: w < 700 ? 800 : 900 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  for (const p of PAGES) {
    await page.goto(`${BASE}/${lang}/${p}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const over = await page.evaluate(() =>
      document.documentElement.scrollWidth - innerWidth);
    report.push(`${lang} ${w} ${name(p)} overflow ${over}`);
    if (p === "" || process.env.ALL) {
      fs.mkdirSync(`${OUT}/${lang}`, { recursive: true });
      await page.screenshot({ path:
        `${OUT}/${lang}/${name(p)}-${w}.jpg`, fullPage: true,
        type: "jpeg", quality: 58 });
    }
  }
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${OUT}/overflow.txt`, report.join("\n") + "\n");
console.log(report.filter((r) => !r.endsWith(" 0")).join("\n")
  || "no overflow");
