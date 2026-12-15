// Posters: the canvas alone, no copy, as the no-GL fallback and LCP.
// node tools/poster.mjs   (vite on :4711)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const JOBS = [
  { page: '01-particles', steps: 'window.__api.go(1,true);'
    + 'window.__api.step(300)' },
  { page: '02-field', steps: 'window.__api.pointer.path=(t)=>'
    + '[-0.7+t,0.2-t*0.15];window.__api.step(70)' },
];
const SIZES = [{ w: 1440, h: 900, dpr: 1, tier: 'high', tag: '' },
  { w: 375, h: 812, dpr: 2, tier: 'low', tag: '-375' }];
const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
for (const s of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: s.w,
    height: s.h }, deviceScaleFactor: s.dpr, isMobile: s.w < 700 });
  for (const j of JOBS) {
    const page = await ctx.newPage();
    await page.goto(`${BASE}/${j.page}.html?tier=${s.tier}&still=1`);
    await page.waitForFunction('window.__ready === true', null,
      { timeout: 90000 });
    await page.evaluate(j.steps);
    await page.addStyleTag({ content: '.copy,.shapes,.hud,.scrim,.progress'
      + '{display:none!important}.poster{display:none}' });
    await page.waitForTimeout(500);
    const file = `public/posters/${j.page}${s.tag}.jpg`;
    await page.screenshot({ path: file, type: 'jpeg', quality: 78 });
    console.log(file, fs.statSync(file).size);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
