// Zoomed raw-vs-baked crops: node tools/compare.mjs [bottle lantern phone]
// Writes shots/compare-<name>.jpg (left raw, right baked, split 50%).
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4751';
const names = process.argv.slice(2).length ? process.argv.slice(2)
  : ['bottle', 'lantern', 'phone'];
const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
fs.mkdirSync('shots', { recursive: true });
for (const n of names) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log(n, 'ERR', e.message));
  await page.goto(`${BASE}/viewer.html?p=${n}&tier=high&still=1&yaw=-0.4`);
  await page.waitForFunction('window.__ready === true', null,
    { timeout: 120000 }).catch(() => console.log(n, 'not ready'));
  await page.waitForTimeout(900);
  await page.screenshot({ path: `shots/compare-${n}.jpg`, type: 'jpeg',
    quality: 88, clip: { x: 480, y: 70, width: 480, height: 780 } });
  console.log('shot', n);
  await ctx.close();
}
await browser.close();
