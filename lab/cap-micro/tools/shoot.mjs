// Capture states of every demo: node tools/shoot.mjs [page...]
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { STEPS } from './steps.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const SIZES = [
  { w: 1440, h: 900, dpr: 1, mobile: false },
  { w: 375, h: 812, dpr: 2, mobile: true },
];
const only = process.argv.slice(2);
const browser = await chromium.launch();
fs.mkdirSync('shots', { recursive: true });
for (const [page, run] of Object.entries(STEPS)) {
  if (only.length && !only.includes(page)) continue;
  for (const s of SIZES) {
    const ctx = await browser.newContext({
      viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr,
      isMobile: s.mobile, hasTouch: s.mobile });
    const p = await ctx.newPage();
    p.on('pageerror', (e) => console.log(page, 'ERR', e.message));
    p.on('console', (m) => m.type() === 'error'
      && console.log(page, 'console', m.text().slice(0, 200)));
    const shot = (tag) => p.screenshot({ type: 'jpeg', quality: 86,
      path: `shots/${page}-${tag}-${s.w}.jpg` });
    await run(p, { BASE, shot, mobile: s.mobile });
    console.log('done', page, s.w);
    await ctx.close();
  }
}
await browser.close();
