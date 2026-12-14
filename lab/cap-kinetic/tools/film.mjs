// Live (not frozen) frames: timings after load, then wheel scrolling.
//   node tools/film.mjs <name> <out-prefix> [load|scroll] [w] [h]
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const [name, prefix, mode = 'load', W = '1440', H = '900'] =
  process.argv.slice(2);
const mobile = +W < 600;
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: +W, height: +H }, deviceScaleFactor: mobile ? 2 : 1,
  isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(`${BASE}/${name}.html`);
const t0 = Date.now();
await page.waitForFunction('window.__ready === true');
fs.mkdirSync('shots/film', { recursive: true });
const snap = async (i) => page.screenshot({
  path: `shots/film/${prefix}-${i}.jpg`, type: 'jpeg', quality: 80 });
if (mode === 'load') {
  for (const [i, ms] of [150, 350, 650, 1100].entries()) {
    await page.waitForTimeout(Math.max(0, ms - (Date.now() - t0 - 200)));
    await snap(i);
  }
} else {
  for (let i = 0; i < 4; i++) {
    await page.mouse.move(W / 2, H / 2);
    await page.mouse.wheel(0, i === 0 ? 0 : 520);
    await page.waitForTimeout(i === 0 ? 400 : 260);
    await snap(i);
  }
}
await browser.close();
