// The first screen alone, at the eight widths, in both languages.
// End state (reduced motion), plus one mid-animation frame each.
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_CORE ?? "playwright-core");
const BASE = process.env.BASE ?? "http://localhost:4173";
const OUT = process.argv[2] ?? "hero";
const SIZES = [[320, 700], [375, 812], [414, 896], [768, 1024],
  [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath:
  process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const log = [];
for (const lang of ["en", "ar"]) for (const [w, h] of SIZES) {
  for (const motion of ["reduce", "no-preference"]) {
    const ctx = await browser.newContext({ viewport: { width: w,
      height: h }, reducedMotion: motion });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/${lang}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    if (motion === "no-preference") {
      if (w !== 375 && w !== 1280) { await ctx.close(); continue; }
      await page.waitForTimeout(1500);
    }
    const over = await page.evaluate(() =>
      document.documentElement.scrollWidth - innerWidth);
    log.push(`${lang} ${w} ${motion} overflow ${over}`);
    const tag = motion === "reduce" ? "" : "-mid-motion";
    // Crop to the hero when it ends above the fold (no other section).
    const end = await page.evaluate(() => Math.ceil(document
      .querySelector(".hero").getBoundingClientRect().bottom));
    await page.screenshot({ path: `${OUT}/hero-${lang}-${w}${tag}.jpg`,
      type: "jpeg", quality: 62,
      clip: { x: 0, y: 0, width: w, height: Math.min(h, end) } });
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync(`${OUT}/overflow.txt`, log.join("\n") + "\n");
console.log(log.filter((l) => !l.endsWith(" 0")).join("\n") || "no overflow");
