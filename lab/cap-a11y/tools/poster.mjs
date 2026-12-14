// Cut the poster stills from the live scene (software GL is fine):
//   node tools/poster.mjs   (needs `npm run dev` on port 4711)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const SHOTS = [
  { name: 'hero-wide', w: 1600, h: 1280, ry: 0.12 },
  { name: 'hero-square', w: 1000, h: 1000, ry: 0.12 },
];
fs.mkdirSync('.scratch', { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader',
  '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const s of SHOTS) {
  const page = await browser.newPage({ viewport: { width: s.w,
    height: s.h } });
  page.on('pageerror', (e) => console.log('ERR', e.message));
  await page.goto(`${BASE}/poster.html?ry=${s.ry}`);
  await page.waitForFunction('window.__ready === true', null,
    { timeout: 60000 });
  await page.screenshot({ path: `.scratch/${s.name}.png` });
  console.log('wrote', s.name);
  await page.close();
}
await browser.close();
