// Stills at 1440x900 and 375x812: node tools/shoot.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:4711';
const SIZES = [
  { n: 1440, w: 1440, h: 900, dpr: 1, mobile: false },
  { n: 375, w: 375, h: 812, dpr: 2, mobile: true },
];
const PATHS = [['live', '?still=1&t=4'], ['poster', '?poster=1']];
const browser = await chromium.launch({ args: [
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist'] });
fs.mkdirSync('shots', { recursive: true });
for (const s of SIZES) {
  for (const [label, q] of PATHS) {
    const ctx = await browser.newContext({
      viewport: { width: s.w, height: s.h }, deviceScaleFactor: s.dpr,
      isMobile: s.mobile, hasTouch: s.mobile,
      reducedMotion: label === 'poster' ? 'reduce' : 'no-preference' });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => console.log('ERR', e.message));
    await page.goto(BASE + '/' + q);
    await page.waitForFunction('window.__ready === true');
    await page.waitForLoadState('networkidle');
    for (const img of await page.$$('img[loading=lazy]')) {
      await img.scrollIntoViewIfNeeded();
    }
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        scrollTo(0, y); await new Promise((r) => setTimeout(r, 120));
      }
      scrollTo(0, 0);
      document.querySelectorAll('.rv *').forEach((e) => e.classList.add('in'));
    });
    await page.waitForTimeout(1500);
    await page.waitForTimeout(600);
    const base = `shots/page-${label}-${s.n}`;
    await page.screenshot({ path: `${base}-fold.jpg`, type: 'jpeg',
      quality: 86 });
    await page.screenshot({ path: `${base}-full.jpg`, type: 'jpeg',
      quality: 70, fullPage: true });
    console.log('shot', base);
    await ctx.close();
  }
}
await browser.close();
