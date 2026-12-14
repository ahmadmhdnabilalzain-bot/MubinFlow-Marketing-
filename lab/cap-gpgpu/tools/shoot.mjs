// Stills: node tools/shoot.mjs [name] ; needs `vite --port 4711` running.
// Each demo exposes window.__api.step(n); we step it, then screenshot.
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const SIZES = [
  { w: 1440, h: 900, dpr: 1, tier: 'high', mobile: false },
  { w: 375, h: 812, dpr: 2, tier: 'low', mobile: true },
];
// One entry per still: page, suffix, query, steps, optional script.
const SHOTS = JSON.parse(fs.readFileSync('tools/shots.json', 'utf8'));
const only = process.argv.slice(2);

const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
fs.mkdirSync('shots', { recursive: true });
for (const s of SIZES) {
  const ctx = await browser.newContext({
    viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr,
    isMobile: s.mobile, hasTouch: s.mobile,
    reducedMotion: process.env.REDUCE ? 'reduce' : 'no-preference' });
  for (const shot of SHOTS) {
    if (only.length && !only.some((o) => shot.name.startsWith(o))) continue;
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log(shot.name, 'ERR', e.message));
    page.on('console', (m) => m.type() === 'error'
      && console.log(shot.name, 'console', m.text().slice(0, 200)));
    await page.goto(`${BASE}/${shot.page}.html?tier=${s.tier}&still=1`
      + `${shot.query || ''}`);
    await page.waitForFunction('window.__ready === true',
      null, { timeout: 90000 }).catch(() => console.log(shot.name, 'not ready'));
    for (const step of shot.steps || []) {
      await page.evaluate(step);
    }
    await page.waitForTimeout(500);
    const file = `shots/${shot.name}-${s.w}.jpg`;
    await page.screenshot({ path: file, type: 'jpeg', quality: 86 });
    console.log('shot', file);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
