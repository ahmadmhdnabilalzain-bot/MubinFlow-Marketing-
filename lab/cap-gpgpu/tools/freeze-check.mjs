// Wheel past the pinned section: the page must keep scrolling (Lenis
// must not sleep with the render loop). Exit code 1 on a freeze.
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${BASE}/03-assemble.html?tier=low`);
await page.waitForFunction('window.__ready === true', null,
  { timeout: 90000 });
await page.mouse.move(700, 450);
const max = await page.evaluate(
  () => document.documentElement.scrollHeight - innerHeight);
let last = -1;
for (let i = 0; i < 40; i += 1) {
  await page.mouse.wheel(0, 400);
  await page.waitForTimeout(250);
}
await page.waitForTimeout(2500);
last = await page.evaluate(() => scrollY);
console.log('scrollY', Math.round(last), 'of', max);
await browser.close();
process.exit(last > max - 5 ? 0 : 1);
