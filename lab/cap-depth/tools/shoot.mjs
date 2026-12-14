// Stills and scroll filmstrips: node tools/shoot.mjs <page> [<page>...]
// Pages: css-depth r3f-depth relight. Needs the dev server on :4731.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4731';
const VIEWS = [
  { tag: '1440', w: 1440, h: 900, dpr: 1, mobile: false },
  { tag: '375', w: 375, h: 812, dpr: 2, mobile: true },
];
const STOPS = [0, 0.25, 0.5, 0.75, 1];
const pages = process.argv.slice(2);
if (!pages.length) throw new Error('name at least one page');

async function scrollTo(page, p) {
  await page.evaluate((q) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo(0, max * q);
  }, p);
  await page.waitForTimeout(+(process.env.SETTLE || 700));
}

async function shoot(browser, name, v, calm) {
  const ctx = await browser.newContext({
    viewport: { width: v.w, height: v.h }, deviceScaleFactor: v.dpr,
    isMobile: v.mobile, hasTouch: v.mobile,
    reducedMotion: calm ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log(name, 'ERR', e.message));
  page.on('console', (m) => m.type() === 'error'
    && console.log(name, 'console', m.text().slice(0, 160)));
  await page.goto(`${BASE}/${name}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(+(process.env.WAIT || 1500));
  const mode = calm ? 'calm' : 'full';
  for (const p of calm ? [0] : STOPS) {
    await scrollTo(page, p);
    const file = `shots/${name}-${v.tag}-${mode}-${Math.round(p * 100)}.png`;
    await page.screenshot({ path: file });
    console.log('shot', file);
  }
  await ctx.close();
}

const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
fs.mkdirSync('shots', { recursive: true });
for (const name of pages) {
  for (const v of VIEWS) {
    await shoot(browser, name, v, false);
    await shoot(browser, name, v, true);
  }
}
await browser.close();
