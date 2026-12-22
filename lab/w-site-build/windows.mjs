// Frames every tenth of a window over the first windows of the home page,
// so no empty moment or double reflection goes unseen; on a phone width
// the page is moved by real touch gestures.
// usage: node lab/w-site-build/windows.mjs <build> <folder> [w] [h] [n]
import { chromium } from 'playwright';
import { serve } from '../../tools/lib/site-qa-serve.mjs';

const [build, dir, w = '1440', h = '900', n = '30'] = process.argv.slice(2);
const site = await serve(build);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const phone = Number(w) < 600;
const context = await browser.newContext({ viewport: { width: Number(w),
  height: Number(h) }, hasTouch: phone, isMobile: phone });
const page = await context.newPage();
const session = await context.newCDPSession(page);
await page.goto(`${site.origin}/en/`, { waitUntil: 'networkidle' });
// a finger going up the screen, then held still so nothing is flung
const touch = (type, y) => session.send('Input.dispatchTouchEvent', { type,
  touchPoints: y === undefined ? [] : [{ x: 190, y }] });
async function swipe(by) {
  await touch('touchStart', 600);
  for (let s = 1; s <= 8; s += 1) {
    await touch('touchMove', 600 - Math.round((by + 15) * (s / 8)));
  }
  await page.waitForTimeout(120);
  await touch('touchMove', 600 - by - 15);
  await touch('touchEnd');
}
for (let i = 0; i <= Number(n); i += 1) {
  await page.waitForTimeout(250);
  await page.screenshot({ type: 'jpeg', quality: 70, scale: 'css',
    path: `${dir}/w${w}-${String(i).padStart(2, '0')}.jpg` });
  const by = Math.round(Number(h) / 10);
  if (phone) {
    await swipe(by);
  } else await page.evaluate((y) => scrollBy(0, y), by);
}
const end = await page.evaluate(() => Math.round(scrollY));
console.log(JSON.stringify({ scrolled: end, want: Number(n) * Number(h) / 10 }));
await browser.close();
await site.close();
