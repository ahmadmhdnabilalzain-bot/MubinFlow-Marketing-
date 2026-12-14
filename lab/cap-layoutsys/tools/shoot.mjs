// Shoot every demo at 1440 and 375, English and Arabic.
// usage: node tools/shoot.mjs [name-prefix...]  (dev server on 4811)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE || 'http://127.0.0.1:4811';
const SIZES = [
  { w: 1440, h: 900, dpr: 1, mobile: false },
  { w: 375, h: 812, dpr: 2, mobile: true },
];
const only = process.argv.slice(2);
const pages = fs.readdirSync('.').filter((f) => /^\d-.*\.html$/.test(f))
  .map((f) => f.replace('.html', ''))
  .filter((n) => !only.length || only.some((o) => n.startsWith(o)));

async function shoot(browser, name, s, lang) {
  const ctx = await browser.newContext({
    viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr,
    isMobile: s.mobile, hasTouch: s.mobile });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log(name, 'ERR', e.message));
  page.on('console', (m) => m.type() === 'error'
    && console.log(name, 'console', m.text().slice(0, 200)));
  await page.goto(`${BASE}/${name}.html?lang=${lang}`);
  await page.waitForFunction('window.__ready === true', null,
    { timeout: 20000 }).catch(() => console.log(name, 'not ready'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const file = `shots/${name}-${lang}-${s.w}.png`;
  await page.screenshot({ path: file, fullPage: true });
  console.log('shot', file);
  await ctx.close();
}

const browser = await chromium.launch();
fs.mkdirSync('shots', { recursive: true });
for (const name of pages) {
  for (const s of SIZES) {
    for (const lang of ['en', 'ar']) await shoot(browser, name, s, lang);
  }
}
await browser.close();
