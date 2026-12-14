// Stills and a scroll filmstrip: node tools/shoot.mjs [page...]
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const SIZES = [
  { w: 1440, h: 900, dpr: 1, mobile: false },
  { w: 375, h: 812, dpr: 2, mobile: true },
];
const STEPS = [0, 0.18, 0.4, 0.62, 0.82, 1];
const pages = process.argv.slice(2).length ? process.argv.slice(2)
  : ['01-frames', '03-beats'];

async function scrollTo(page, p) {
  await page.evaluate((k) => {
    const max = document.documentElement.scrollHeight - innerHeight;
    scrollTo(0, k * max);
  }, p);
  await page.waitForTimeout(1600);
}

const browser = await chromium.launch();
fs.mkdirSync('shots', { recursive: true });
for (const name of pages) {
  for (const s of SIZES) {
    const ctx = await browser.newContext({
      viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr,
      isMobile: s.mobile, hasTouch: s.mobile });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log(name, 'ERR', e.message));
    await page.goto(`${BASE}/${name}.html?hud=1`);
    await page.waitForFunction('window.__ready === true', null,
      { timeout: 60000 }).catch(() => console.log(name, 'not ready'));
    for (const p of STEPS) {
      await scrollTo(page, p);
      const file = `shots/${name}-${s.w}-p${String(Math.round(p * 100))
        .padStart(3, '0')}.jpg`;
      await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
      console.log('shot', file);
    }
    await ctx.close();
  }
}
await browser.close();
