// One browser, every evidence still. usage: node tools/evidence.mjs [filter]
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4811';
const D = { w: 1440, h: 900, dpr: 1 };
const P = { w: 375, h: 812, dpr: 2 };
const T = 't=2.4';
const SHOTS = [
  ['hero-en-1440', `lang=en&${T}&mouse=0.62,0.42`, D],
  ['hero-ar-1440', `lang=ar&${T}&mouse=0.55,0.45`, D],
  ['hero-en-375', `lang=en&${T}&mouse=0.5,0.4`, P],
  ['hero-ar-375', `lang=ar&${T}&mouse=0.5,0.4`, P],
  ...[0, 0.6, 1.2, 2.0].map((t) => [`intro-${t.toFixed(1)}`,
    `lang=en&t=${t}&mouse=0.62,0.42`, D]),
  ...[['a', '0.15,0.25'], ['b', '0.5,0.82'], ['c', '0.88,0.3'],
    ['d', '0.3,0.6']].map(([k, m]) => [`pointer-${k}`,
    `lang=en&${T}&mouse=${m}`, D]),
  ...[0, 0.33, 0.66].flatMap((s) => [
    [`scroll-${s}-1440`, `lang=en&${T}&mouse=0.55,0.45&scroll=${s}`, D],
    [`scroll-${s}-375`, `lang=en&${T}&mouse=0.5,0.4&scroll=${s}`, P]]),
  ['reduced-en-1440', 'lang=en', D, { reducedMotion: 'reduce' }],
  ['reduced-en-375', 'lang=en', P, { reducedMotion: 'reduce' }],
];
const only = process.argv[2];

const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
for (const [name, query, s, extra = {}] of SHOTS) {
  if (only && !name.startsWith(only)) continue;
  const mobile = s.w < 600;
  const ctx = await browser.newContext({ viewport: { width: s.w,
    height: s.h }, deviceScaleFactor: s.dpr, isMobile: mobile,
  hasTouch: mobile, ...extra });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log(name, 'ERR', e.message));
  await page.goto(`${BASE}/?${query}`);
  await page.waitForFunction('window.__ready === true && window.__fonts',
    null, { timeout: 90000 }).catch(() => console.log(name, 'not ready'));
  await page.waitForTimeout(+(process.env.WAIT || 3500));
  await page.screenshot({ path: `shots/${name}.png` });
  console.log('shot', name);
  await ctx.close();
}
await browser.close();
