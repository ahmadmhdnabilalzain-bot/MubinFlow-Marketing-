// Pointer-depth proof: shoot a page with the pointer at two corners.
// node tools/pointer.mjs css-depth|r3f-depth [scroll 0..1]
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4731';
const name = process.argv[2];
const at = +(process.argv[3] || 0);
const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(`${BASE}/${name}`, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await page.evaluate((q) => scrollTo(0, (document.documentElement
  .scrollHeight - innerHeight) * q), at);
for (const [tag, x, y] of [['left', 80, 120], ['right', 1360, 780]]) {
  await page.mouse.move(x, y, { steps: 6 });
  await page.waitForTimeout(+(process.env.SETTLE || 2500));
  await page.screenshot({ path: `shots/${name}-pointer-${tag}.png` });
  console.log('shot', tag);
}
await browser.close();
