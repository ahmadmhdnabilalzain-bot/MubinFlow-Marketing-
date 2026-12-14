// Stills at the eight widths in both languages, the poster fallback,
// and a short video at 1440 and at 375 (Playwright recordVideo).
// `?mode=3d` forces the canvas on the sandbox's software renderer.
import { mkdirSync, renameSync, readdirSync, writeFileSync }
  from 'node:fs';
import { launch, BASE } from './pw.mjs';

const OUT = new URL('../shots/', import.meta.url).pathname;
const ALL = [[320, 700], [375, 812], [414, 896], [768, 1024],
  [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const WIDTHS = ALL.filter(([w]) => !process.env.MAXW || w <= +process.env.MAXW);
mkdirSync(OUT, { recursive: true });
const only = process.argv[2];
const browser = await launch();
const report = [];
const widthOf = (p) => p.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  innerWidth }));
async function overflow(p, tag) {
  const { scrollWidth, innerWidth: iw } = await widthOf(p);
  const ok = scrollWidth <= iw;
  report.push(`${ok ? 'PASS' : 'FAIL'} ${tag} scrollWidth=${scrollWidth}`
    + ` innerWidth=${iw}`);
}

async function stills() {
  for (const lang of ['en', 'ar']) {
    for (const [w, h] of WIDTHS) {
      const ctx = await browser.newContext({
        viewport: { width: w, height: h }, hasTouch: w < 700,
      });
      const p = await ctx.newPage();
      await p.goto(`${BASE}/${lang}/?mode=3d`, { waitUntil: 'load' });
      await p.waitForTimeout(4500);
      await overflow(p, `${lang}-${w} hero`);
      await p.screenshot({ path: `${OUT}${lang}-${w}-hero.png` });
      await p.evaluate(() => scrollTo(0, innerHeight * 1.05));
      await p.waitForTimeout(3500);
      await overflow(p, `${lang}-${w} chapter`);
      await p.screenshot({ path: `${OUT}${lang}-${w}-chapter.png` });
      await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
      await p.waitForTimeout(1500);
      await overflow(p, `${lang}-${w} end of page`);
      await ctx.close();
      console.log('still', lang, w);
    }
  }
}

async function posters() {
  for (const lang of ['en', 'ar']) {
    for (const [w, h] of [[390, 844], [1440, 900]]) {
      const ctx = await browser.newContext({
        viewport: { width: w, height: h }, reducedMotion: 'reduce',
      });
      const p = await ctx.newPage();
      await p.goto(`${BASE}/${lang}/`, { waitUntil: 'load' });
      await p.waitForTimeout(1500);
      await overflow(p, `${lang}-${w} poster`);
      await p.screenshot({ path: `${OUT}poster-${lang}-${w}.png` });
      await p.screenshot({ path: `${OUT}poster-${lang}-${w}-full.png`,
        fullPage: true });
      await ctx.close();
    }
  }
}

async function video(w, h, name, steps, lang = 'en', q = '?mode=3d') {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h }, hasTouch: w < 700,
    recordVideo: { dir: `${OUT}.tmp`, size: { width: w, height: h } },
  });
  const p = await ctx.newPage();
  await p.goto(`${BASE}/${lang}/${q}`, {
    waitUntil: 'load' });
  await p.waitForTimeout(3500);
  await p.mouse.move(w * 0.6, h * 0.5);
  for (let i = 0; i < steps; i += 1) {
    await p.mouse.wheel(0, h * 0.14);
    await p.waitForTimeout(150);
  }
  await p.waitForTimeout(1500);
  await ctx.close();
  const f = readdirSync(`${OUT}.tmp`).find((x) => x.endsWith('.webm'));
  renameSync(`${OUT}.tmp/${f}`, `${OUT}${name}.webm`);
  console.log('video', name);
}

if (!only || only === 'stills' || only === 'flat') await stills();
if (!only || only === 'posters' || only === 'flat') await posters();
if (!only || only === 'video') {
  const sets = [['poster', ''], ['scene', '?mode=3d']];
  for (const [kind, q] of sets) {
    if (process.env.KIND && process.env.KIND !== kind) continue;
    if (!process.env.SKIP1440)
      await video(1440, 900, `tour-${kind}-1440`, 46, 'en', q);
    await video(375, 812, `tour-${kind}-375`, 46, 'en', q);
    await video(375, 812, `tour-${kind}-ar-375`, 46, 'ar', q);
  }
}
await browser.close();
if (report.length) {
  writeFileSync(`${OUT}overflow.txt`, `${report.join('\n')}\n`);
  console.log(report.join('\n'));
}
