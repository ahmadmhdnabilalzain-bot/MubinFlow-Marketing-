// Is the whole headline plus sub line inside the first screen? 8 sizes.
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4811';
const SIZES = [[375, 812], [390, 844], [768, 1024], [1024, 768],
  [1280, 720], [1440, 900], [1920, 1080], [2560, 1440]];
const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
let bad = 0;
for (const lang of ['en', 'ar']) {
  for (const [w, h] of SIZES) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(`${BASE}/?lang=${lang}&t=2.4&mouse=0.5,0.5`);
    await page.waitForFunction('window.__ready && window.__fonts',
      null, { timeout: 90000 });
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      const q = (s) => document.querySelector(s).getBoundingClientRect();
      const lines = [...document.querySelectorAll('.line-in')]
        .map((l) => l.getBoundingClientRect());
      return { nav: q('.nav').bottom, sub: q('.sub'), h1: q('.headline'),
        left: Math.min(...lines.map((l) => l.left)),
        right: Math.max(...lines.map((l) => l.right)) };
    });
    const ok = r.h1.top >= r.nav - 1 && r.h1.bottom <= r.sub.top + 4
      && r.left >= 0 && r.right <= w && r.sub.bottom <= h;
    if (!ok) bad += 1;
    console.log(lang, `${w}x${h}`, ok ? 'ok' : 'CLIPPED',
      `top ${r.h1.top | 0} nav ${r.nav | 0} bottom ${r.h1.bottom | 0}`,
      `sub ${r.sub.top | 0}-${r.sub.bottom | 0} x ${r.left | 0}..${r.right | 0}`);
    await page.close();
  }
}
await browser.close();
process.exit(bad ? 1 : 0);
