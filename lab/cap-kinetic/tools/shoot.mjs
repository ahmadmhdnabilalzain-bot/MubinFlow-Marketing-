// Stills at 1440x900 and 375x812, plus reduced-motion variants.
//   node tools/shoot.mjs <name> [scrollFraction ...]
// Needs the dev server on :4711. Playwright is preinstalled globally.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const [name, ...rest] = process.argv.slice(2);
const stops = rest.length ? rest.map(Number) : [0];
const SIZES = [
  { w: 1440, h: 900, dpr: 1, mobile: false },
  { w: 375, h: 812, dpr: 2, mobile: true },
];
const browser = await chromium.launch();
fs.mkdirSync('shots', { recursive: true });
for (const reduce of [false, true]) {
  for (const s of SIZES) {
    const ctx = await browser.newContext({
      viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr,
      isMobile: s.mobile, hasTouch: s.mobile,
      reducedMotion: reduce ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log(name, 'ERR', e.message));
    page.on('console', (m) => m.type() === 'error'
      && console.log(name, 'console', m.text().slice(0, 160)));
    await page.goto(`${BASE}/${name}.html?still=1`);
    await page.waitForFunction('window.__ready === true', null,
      { timeout: 20000 }).catch(() => console.log(name, 'not ready'));
    for (const f of stops) {
      await page.evaluate((fr) => scrollTo(0,
        fr * (document.documentElement.scrollHeight - innerHeight)), f);
      await page.waitForTimeout(500);
      const tag = `${s.w}${reduce ? '-reduced' : ''}`;
      const file = `shots/${name}-${tag}-${Math.round(f * 100)}.jpg`;
      await page.screenshot({ path: file, type: 'jpeg', quality: 84 });
      console.log('shot', file);
    }
    await ctx.close();
  }
}
await browser.close();
