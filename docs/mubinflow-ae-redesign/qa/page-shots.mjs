// node page-shots.mjs <baseUrl> <outDir> [widths]
// Full-page stills (PNG; pack with page-pack.py) and the sideways overflow
// at every width, both languages.
import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire(
  new URL("../../../packages/arabic-check/package.json",
    import.meta.url).pathname,
);
const { chromium } = req("playwright-core");
const [base, out, ws] = process.argv.slice(2);
const widths = (ws || "320,375,414,768,1024,1280,1440,1920")
  .split(",")
  .map(Number);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const rows = [];
for (const lang of ["en", "ar"])
  for (const w of widths) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(`${base}${lang === "ar" ? "/ar/" : "/"}`, {
      waitUntil: "load",
    });
    await p.evaluate(() => document.fonts.ready);
    // load the lazy images
    await p.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 150));
      }
      scrollTo(0, 0);
    });
    await p.waitForTimeout(1500);
    const overflow = await p.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    const height = await p.evaluate(
      () => document.documentElement.scrollHeight,
    );
    if (w === 375 || w === 1440)
      await p.screenshot({
        path: `${out}/page-${lang}-${w}.png`,
        fullPage: true,
      });
    rows.push({ lang, w, overflow, height });
    await ctx.close();
  }
await b.close();
fs.writeFileSync(`${out}/page.json`, JSON.stringify(rows, null, 1));
console.log(rows.filter((r) => r.overflow).length, "overflow");
