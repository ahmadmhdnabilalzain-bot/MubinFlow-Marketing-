// Stills for every demo. Usage:
//   NODE_PATH=$(npm root -g) node tools/shoot.mjs [prefix...] [--poster]
// --poster writes public/posters/NN-{desktop,phone}.jpg (bare, no copy).
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const args = process.argv.slice(2);
const poster = args.includes('--poster');
const only = args.filter((a) => !a.startsWith('--'));
const EXTRA = process.env.Q || '';
const SIZES = [
  { tag: 'desktop', w: 1440, h: 900, dpr: 1, tier: 'high', m: false,
    pw: 1600, ph: 1000 },
  { tag: 'phone', w: 375, h: 812, dpr: 2, tier: 'low', m: true,
    pw: 780, ph: 1688 },
];
const pages = fs.readdirSync('.').filter((f) => /^\d\d-.*\.html$/.test(f))
  .map((f) => f.replace('.html', ''))
  .filter((n) => !only.length || only.some((o) => n.startsWith(o)));

async function one(browser, name, s) {
  const big = poster;
  const ctx = await browser.newContext({
    viewport: { width: big ? s.pw / (s.m ? 2 : 1) : s.w,
      height: big ? s.ph / (s.m ? 2 : 1) : s.h },
    deviceScaleFactor: s.dpr, isMobile: s.m, hasTouch: s.m });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log(name, 'ERR', e.message));
  page.on('console', (m) => m.type() === 'error'
    && console.log(name, 'console', m.text().slice(0, 300)));
  const q = `tier=${s.tier}&still=1${poster ? '&bare=1' : ''}&${EXTRA}`;
  await page.goto(`${BASE}/${name}.html?${q}`);
  await page.waitForFunction('window.__ready === true', null,
    { timeout: +(process.env.WAIT || 120000) })
    .catch(() => console.log(name, 'not ready'));
  await page.waitForTimeout(1500);
  const num = name.slice(0, 2);
  const file = poster ? `public/posters/${num}-${s.tag}.jpg`
    : `shots/${name}-${s.w}${process.env.TAG || ''}.jpg`;
  await page.screenshot({ path: file, type: 'jpeg',
    quality: poster ? 74 : 86 });
  console.log('shot', file, fs.statSync(file).size);
  await ctx.close();
}

const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
fs.mkdirSync('shots', { recursive: true });
for (const name of pages) for (const s of SIZES) await one(browser, name, s);
await browser.close();
