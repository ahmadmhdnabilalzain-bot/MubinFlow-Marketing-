#!/usr/bin/env node
// Measures one page: load, largest paint, layout shift, weight, menu,
// reduced-motion rules. Own pictures go to --out and are deleted by us.
//   node lab/w-floor-d/measure.mjs <url> <outdir>
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire('/opt/node-tools/');
const { chromium, devices } = require('playwright');
const [url, out] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const PROBE = `(() => { window.__m = { lcp: 0, cls: 0 };
  new PerformanceObserver((l) => { for (const e of l.getEntries())
    window.__m.lcp = e.startTime; }).observe({type:
    'largest-contentful-paint', buffered: true});
  new PerformanceObserver((l) => { for (const e of l.getEntries())
    if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({type:
    'layout-shift', buffered: true}); })()`;
async function one(browser, name, ctxOpts) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  let bytes = 0; let reqs = 0;
  page.on('response', async (r) => { reqs++;
    try { bytes += Number(r.headers()['content-length'] || 0); }
    catch { /* header missing */ } });
  await page.addInitScript(PROBE);
  const t0 = Date.now();
  let status = 0;
  try { const r = await page.goto(url, { waitUntil: 'load',
    timeout: 45000 }); status = r.status(); }
  catch (e) { return { name, error: String(e).slice(0, 120) }; }
  const loadMs = Date.now() - t0;
  await page.waitForTimeout(3500);
  const m = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const fonts = [...new Set([...document.querySelectorAll(
      'h1,h2,p,a,button')].slice(0, 60).map((e) =>
      getComputedStyle(e).fontFamily.split(',')[0].trim()))];
    let rm = 0; let tr = 0;
    for (const s of document.styleSheets) { try {
      for (const r of s.cssRules) {
        if (r.media && /reduced-motion/.test(r.conditionText || '')) rm++;
        if (r.cssText && /transition|animation/.test(r.cssText)) tr++;
      } } catch { /* cross-origin sheet */ } }
    const h1 = document.querySelector('h1');
    const cs = h1 && getComputedStyle(h1);
    return { m: window.__m, dcl: Math.round(nav.domContentLoadedEventEnd),
      fonts, rm, tr, h1: h1 && h1.innerText.slice(0, 90),
      h1size: cs && cs.fontSize, h1w: cs && cs.fontWeight,
      scrollW: document.documentElement.scrollWidth,
      vw: innerWidth, video: document.querySelectorAll('video').length,
      canvas: document.querySelectorAll('canvas').length,
      forms: document.querySelectorAll('form').length,
      imgs: document.images.length };
  });
  let menu = null;
  if (name === 'phone') {
    const b = page.locator('button,[role=button],a').filter({ hasText:
      /^\\s*(menu|open menu|navigation)\\s*$/i }).first();
    const al = page.locator(
      '[aria-label*="menu" i],[aria-label*="navigation" i]').first();
    const el = (await b.count()) ? b : al;
    if (await el.count()) { try { await el.click({ timeout: 3000 });
      await page.waitForTimeout(1200);
      const links = await page.evaluate(() => [...document.querySelectorAll(
        'nav a, [role=dialog] a, [class*=menu] a')]
        .filter((a) => a.offsetWidth > 0).map((a) =>
        a.innerText.trim().slice(0, 28)).filter(Boolean).slice(0, 14));
      await page.screenshot({ path: `${out}/phone-menu.png` });
      menu = { opened: true, links }; }
    catch (e) { menu = { opened: false, why: String(e).slice(0, 80) }; } }
    else menu = { opened: false, why: 'no menu button found' };
  }
  await ctx.close();
  return { name, status, loadMs, dcl: m.dcl, lcp: Math.round(m.m.lcp),
    cls: +m.m.cls.toFixed(3), kb: Math.round(bytes / 1024), reqs,
    fonts: m.fonts, reducedMotionRules: m.rm, motionRules: m.tr,
    h1: m.h1, h1size: m.h1size, h1weight: m.h1w, video: m.video,
    canvas: m.canvas, forms: m.forms, imgs: m.imgs,
    sideScroll: m.scrollW > m.vw + 2, menu };
}
const browser = await chromium.launch();
const d = await one(browser, 'desktop', { viewport: { width: 1440,
  height: 900 } });
const p = await one(browser, 'phone', { ...devices['iPhone 13'] });
await browser.close();
const res = { url, at: new Date().toISOString().slice(0, 10), d, p };
fs.writeFileSync(`${out}/speed.json`, JSON.stringify(res, null, 1));
console.log(url, 'D', d.loadMs, d.lcp, d.cls, 'P', p.loadMs, p.lcp,
  p.cls, p.sideScroll ? 'SIDESCROLL' : '', p.menu && p.menu.opened
  ? 'menu' : 'nomenu', d.error || p.error || '');
