// Per width and language: no horizontal overflow, and the dial outline
// does not sit behind the hero text. Needs playwright-core + chromium.
import { chromium } from 'playwright-core';

const BASE = process.env.BASE || 'http://localhost:4291';
const SIZES = [[320, 640], [375, 740], [414, 820], [768, 1024],
  [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];
const b = await chromium.launch({ executablePath: process.env.CHROME,
  args: ['--no-sandbox', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let fail = 0;
for (const lang of ['en', 'ar']) {
  for (const [w, h] of SIZES) {
    for (const mode of ['live', 'static']) {
      const p = await b.newPage({ viewport: { width: w, height: h } });
      await p.addInitScript(() => { window.__probe = true; });
      await p.goto(`${BASE}/${lang}/?mode=${mode}`);
      await p.waitForTimeout(mode === 'live' ? 4500 : 800);
      const r = await p.evaluate(() => {
        const rect = (e) => e.getBoundingClientRect();
        const t = ['.hero h1', '.hero .tagline', '.hero .sub',
          '.hero .actions', '.hero .note', '.hero .eyebrow']
          .map((s) => document.querySelector(s))
          .filter((e) => e && getComputedStyle(e).display !== 'none')
          .map(rect);
        const d = window.__dial;
        const hit = d ? t.some((q) => q.left < d.x1 && q.right > d.x0 &&
          q.top < d.y1 && q.bottom > d.y0) : null;
        const lone = [...document.querySelectorAll('body *')]
          .filter((e) => rect(e).right > innerWidth + 1 &&
            getComputedStyle(e).position !== 'fixed').length;
        return { sw: document.documentElement.scrollWidth,
          iw: innerWidth, hit, lone };
      });
      const ok = r.sw <= r.iw && r.hit !== true;
      if (!ok) fail++;
      console.log(lang, w, mode, JSON.stringify(r), ok ? 'ok' : 'FAIL');
      await p.close();
    }
  }
}
await b.close();
process.exit(fail ? 1 : 0);
