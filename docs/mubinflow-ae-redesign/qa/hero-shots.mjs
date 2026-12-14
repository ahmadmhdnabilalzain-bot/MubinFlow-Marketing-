// node hero-shots.mjs <baseUrl> <outDir>
// The hero with the 3D scene on (forced, so a software GPU shows it), at
// eight widths in both languages, a mid-tour still, and a screen video of
// the scroll at 1440 and 375.
import { createRequire } from "node:module";
import fs from "node:fs";
const req = createRequire(
  process.env.PW_FROM ||
    new URL("../../../packages/arabic-check/package.json",
    import.meta.url).pathname,
);
const { chromium } = req("playwright-core");
const [base, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  args: [
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});
const open = async (ctx, lang) => {
  const p = await ctx.newPage();
  p.setDefaultTimeout(120000);
  await p.goto(`${base}${lang === "ar" ? "/ar/" : "/"}?scene=force`, {
    waitUntil: "load",
  });
  await p.waitForFunction(
    () => document.querySelector("[data-hero]").dataset.scene === "on",
    null,
    { timeout: 30000 },
  );
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(1500);
  return p;
};
const rows = [];
const WIDTHS = (process.env.WIDTHS || "320,375,414,768,1024,1280,1440,1920")
  .split(",")
  .map(Number);
for (const lang of ["en", "ar"])
  for (const w of WIDTHS) {
    const ctx = await b.newContext({
      viewport: { width: w, height: w < 700 ? 800 : 900 },
    });
    const p = await open(ctx, lang);
    const o = await p.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    await p.screenshot({ path: `${out}/hero-${lang}-${w}-fold.png` });
    if (w === 1440 || w === 375) {
      await p.evaluate(() => window.scrollTo(0, innerHeight * 1.05));
      await p.waitForTimeout(2200);
      await p.screenshot({ path: `${out}/hero-${lang}-${w}-tour.png` });
    }
    rows.push({ lang, w, overflow: o });
    await ctx.close();
  }
for (const [w, h] of process.env.NOVIDEO
  ? []
  : [
      [1440, 900],
      [375, 812],
    ]) {
  const ctx = await b.newContext({
    viewport: { width: w, height: h },
    recordVideo: { dir: `${out}/video-${w}`, size: { width: w, height: h } },
  });
  const p = await open(ctx, "en");
  const total = await p.evaluate(
    () => document.querySelector("[data-tour]").offsetHeight - innerHeight,
  );
  for (let i = 0; i < 40; i++) {
    await p.mouse.wheel(0, total / 40);
    await p.waitForTimeout(170);
  }
  await p.waitForTimeout(600);
  await ctx.close();
  const f = fs.readdirSync(`${out}/video-${w}`)[0];
  fs.renameSync(`${out}/video-${w}/${f}`, `${out}/hero-tour-${w}.webm`);
  fs.rmdirSync(`${out}/video-${w}`);
}
await b.close();
fs.writeFileSync(`${out}/hero-overflow.json`, JSON.stringify(rows, null, 1));
console.info(
  rows.map((r) => `${r.lang} ${r.w} overflow=${r.overflow}`).join("\n"),
);
