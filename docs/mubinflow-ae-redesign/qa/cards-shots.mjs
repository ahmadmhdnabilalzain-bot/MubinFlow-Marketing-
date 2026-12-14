// node cards-shots.mjs <baseUrl> <outDir>
// The eight product cards (live above, coming soon below) at eight widths,
// both languages: a picture of the block and its overflow.
import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire(
  new URL("../../../packages/arabic-check/package.json",
    import.meta.url).pathname,
);
const { chromium } = req("playwright-core");
const [base, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const rows = [];
for (const lang of ["en", "ar"])
  for (const w of [320, 375, 414, 768, 1024, 1280, 1440, 1920]) {
    const p = await (
      await b.newContext({ viewport: { width: w, height: 900 } })
    ).newPage();
    await p.goto(`${base}${lang === "ar" ? "/ar/" : "/"}`, {
      waitUntil: "load",
    });
    await p.evaluate(() => document.fonts.ready);
    const fam = p.locator(".family");
    await fam.scrollIntoViewIfNeeded();
    await p.waitForTimeout(600);
    const o = await p.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    const n = await p.locator("[data-sector]").count();
    const a = await p
      .locator(".product--soon a, .product--soon button")
      .count();
    await fam.screenshot({ path: `${out}/cards-${lang}-${w}.png` });
    rows.push({ lang, w, overflow: o, cards: n, soonLinks: a });
  }
await b.close();
fs.writeFileSync(`${out}/cards.json`, JSON.stringify(rows, null, 1));
console.log(
  rows.filter((r) => r.overflow || r.cards !== 8 || r.soonLinks).length,
  "problems",
);
