// Frames of a cross-document view transition, slowed to 10 percent.
//   node tools/vt-film.mjs <prefix> [w] [h]
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const [prefix, W = '1440', H = '900'] = process.argv.slice(2);
const mobile = +W < 600;
const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: +W, height: +H }, deviceScaleFactor: mobile ? 2 : 1,
  isMobile: mobile, hasTouch: mobile });
const page = await ctx.newPage();
await page.goto(`${BASE}/04-shop.html`);
await page.waitForFunction('window.__ready === true');
fs.mkdirSync('shots/film', { recursive: true });
const cdp = await ctx.newCDPSession(page);
await cdp.send('Animation.enable');
await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.08 });
const snap = (i) => page.screenshot({
  path: `shots/film/${prefix}-${i}.jpg`, type: 'jpeg', quality: 80 });
await snap(0);
await page.click('.card[data-id="cup"]');
for (let i = 1; i <= 3; i++) {
  await page.waitForTimeout(+(process.env.STEP || 450));
  await snap(i);
}
await page.waitForTimeout(9000);
await snap(4);
console.log('url', page.url());
await browser.close();
