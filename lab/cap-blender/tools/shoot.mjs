// Capture pages at 1440x900 and 375x812: node tools/shoot.mjs [page...]
// Env: BASE (default http://127.0.0.1:4751). Output: shots/<page>-<w>.jpg
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4751';
const JOBS = [
  ['viewer', 'p=bottle&yaw=-0.2'], ['viewer', 'p=lantern&yaw=-0.3'],
  ['viewer', 'p=phone&yaw=-0.35'], ['gallery', ''],
];
const SIZES = [
  { w: 1440, h: 900, dpr: 1, tier: 'high', mobile: false },
  { w: 375, h: 812, dpr: 2, tier: 'low', mobile: true },
  { w: 1440, h: 900, dpr: 1, tier: 'poster', mobile: false, tag: 'poster' },
  // reduced motion, tier not forced: must fall back to the poster
  { w: 375, h: 812, dpr: 2, tier: '', mobile: true, tag: 'reduced',
    reduce: true },
];
const only = process.argv.slice(2);
const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
fs.mkdirSync('shots', { recursive: true });
for (const [page, extra] of JOBS) {
  if (only.length && !only.includes(page)) continue;
  for (const s of SIZES) {
    const ctx = await browser.newContext({
      viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr,
      isMobile: s.mobile, hasTouch: s.mobile,
      reducedMotion: s.reduce ? 'reduce' : 'no-preference' });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => console.log(page, 'ERR', e.message));
    pg.on('console', (m) => m.type() === 'error'
      && console.log(page, 'console', m.text().slice(0, 160)));
    const t = s.tier ? `tier=${s.tier}&` : '';
    const url = `${BASE}/${page}.html?${t}still=1&${extra}`;
    await pg.goto(url);
    await pg.waitForFunction('window.__ready === true', null,
      { timeout: +(process.env.WAIT || 90000) })
      .catch(() => console.log(page, 'not ready'));
    await pg.waitForTimeout(900);
    const tag = extra.match(/p=(\w+)/)?.[1] || page;
    const file = `shots/${tag}-${s.tag || (s.mobile ? 'phone' : 'desk')}.jpg`;
    await pg.screenshot({ path: file, type: 'jpeg', quality: 86 });
    console.log('shot', file);
    await ctx.close();
  }
}
await browser.close();
