// Real scroll test for demo 3: wheel down in steps, shoot each stop.
// node tools/scroll.mjs [desktop|phone]
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const phone = process.argv[2] === 'phone';
const vp = phone ? { width: 375, height: 812 } : { width: 1440, height: 900 };
const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: vp,
  deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone });
const page = await ctx.newPage();
page.on('pageerror', (e) => console.log('ERR', e.message));
await page.goto(`${BASE}/03-assemble.html?tier=${phone ? 'low' : 'high'}`);
await page.waitForFunction('window.__ready === true', null,
  { timeout: 90000 });
fs.mkdirSync('shots', { recursive: true });
const total = await page.evaluate(
  () => document.querySelector('[data-pin]').offsetHeight - innerHeight);
for (const [i, p] of [0, 0.25, 0.45, 0.65, 0.8, 1].entries()) {
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(total * p));
  await page.waitForTimeout(+(process.env.WAIT || 9000));
  const file = `shots/03-scroll-${phone ? 375 : 1440}-${i}.jpg`;
  await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
  console.log('shot', file, 'p=', p);
}
await browser.close();
