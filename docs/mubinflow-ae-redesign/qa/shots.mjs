// node shots.mjs <baseUrl> <outDir> <label>   e.g. before / after
// Eight widths, EN and AR: first screen + full page, and an overflow check.
import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire(
  process.env.PW_FROM ||
    new URL("../../../packages/arabic-check/package.json",
    import.meta.url).pathname,
);
const { chromium } = req("playwright-core");
const [base, out, label] = process.argv.slice(2);
const W = [320, 375, 414, 768, 1024, 1280, 1440, 1920];
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const rows = [];
for (const lang of ["en", "ar"])
  for (const w of W) {
    const ctx = await b.newContext({
      viewport: { width: w, height: w < 700 ? 800 : 900 },
      reducedMotion: "reduce",
    });
    const p = await ctx.newPage();
    await p.goto(base + (lang === "ar" ? "/ar/" : "/"), {
      waitUntil: "networkidle",
    });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(400);
    const o = await p.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
      h: document.documentElement.scrollHeight,
    }));
    await p.screenshot({ path: `${out}/${label}-${lang}-${w}-fold.png` });
    await p.screenshot({
      path: `${out}/${label}-${lang}-${w}-full.png`,
      fullPage: true,
    });
    rows.push({ lang, w, overflow: o.sw - o.cw, height: o.h });
    await ctx.close();
  }
await b.close();
fs.writeFileSync(
  `${out}/${label}-overflow.json`,
  JSON.stringify(rows, null, 1),
);
console.log(
  rows
    .map((r) => `${r.lang} ${r.w} overflow=${r.overflow} h=${r.height}`)
    .join("\n"),
);
