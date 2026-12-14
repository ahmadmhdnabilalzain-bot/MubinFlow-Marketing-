// Capture every demo at 1440 and 375: node tools/shoot.mjs [name...]
import fs from 'node:fs';
import { createRequire } from 'node:module';

// Playwright is installed globally in this lab; set NODE_PATH to it.
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4701';
const SIZES = [
  { w: 1440, h: 900, dpr: 1, tier: 'high', mobile: false },
  { w: 375, h: 812, dpr: 2, tier: 'low', mobile: true },
];
const only = process.argv.slice(2);
const pages = fs.readdirSync('.').filter((f) => /^\d\d-.*\.html$/.test(f))
  .map((f) => f.replace('.html', '')).filter(
    (n) => !only.length || only.some((o) => n.startsWith(o)));

const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
fs.mkdirSync('shots', { recursive: true });
for (const name of pages) {
  for (const s of SIZES) {
    const ctx = await browser.newContext({
      viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr,
      isMobile: s.mobile, hasTouch: s.mobile });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log(name, 'ERR', e.message));
    page.on('console', (m) => m.type() === 'error'
      && console.log(name, 'console', m.text().slice(0, 200)));
    const q = (process.env.NOTIER && name.startsWith('09') ? ''
      : `tier=${s.tier}&`) + 'still=1&p=0.5';
    await page.goto(`${BASE}/${name}.html?${q}`);
    await page.waitForFunction('window.__ready === true',
      null, { timeout: +(process.env.WAIT || 60000) })
      .catch(() => console.log(name, 'not ready'));
    await page.waitForTimeout(800);
    const file = `shots/${name}-${s.w}.jpg`;
    await page.screenshot({ path: file, type: 'jpeg', quality: 84 });
    console.log('shot', file);
    await ctx.close();
  }
}
await browser.close();
