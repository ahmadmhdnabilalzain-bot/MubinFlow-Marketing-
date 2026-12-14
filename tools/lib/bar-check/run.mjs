// Orchestrates the browser: desktop pass, phone pass, results.
import { createRequire } from 'node:module';
import { tour } from './tour.mjs';
import { runStates } from './states.mjs';
import { ensureArabic, fontCheck, bidiCheck } from './arabic.mjs';
import { firstFrame } from './page-ui.mjs';
import * as C from './checks.mjs';

const require = createRequire(import.meta.url);
const VIEWPORTS = {
  1440: { width: 1440, height: 900 },
  375: { width: 375, height: 812 },
};

const TIMING_INIT = () => {
  window.__bc = { lcp: null, cls: 0 };
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) window.__bc.lcp = e.startTime;
  }).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      if (!e.hadRecentInput) window.__bc.cls += e.value;
    }
  }).observe({ type: 'layout-shift', buffered: true });
};

async function open(browser, url, lang, width) {
  const vp = VIEWPORTS[width];
  const ctx = await browser.newContext({
    viewport: vp, isMobile: width === 375, bypassCSP: true,
    locale: lang === 'ar' ? 'ar-AE' : 'en-AE', deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await page.addInitScript(TIMING_INIT);
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForLoadState('networkidle', { timeout: 8000 })
    .catch(() => {});
  await page.waitForTimeout(1200);
  return { ctx, page, vp };
}

async function pass(browser, helper, opts, width) {
  const { ctx, page, vp } = await open(browser, opts.url, opts.lang, width);
  const out = { timing: null, rtl: true };
  if (opts.lang === 'ar') out.rtl = await ensureArabic(page);
  out.timing = await page.evaluate(() => window.__bc);
  out.first = await page.evaluate(firstFrame);
  out.tour = await tour(page, helper, vp);
  if (width === 1440) await extras(page, opts, out);
  await ctx.close();
  return out;
}

async function extras(page, opts, out) {
  await page.evaluate(() => window.scrollTo(0, 0));
  out.states = await runStates(page);
  if (opts.lang === 'ar') {
    out.font = await fontCheck(page);
    out.bidi = await bidiCheck(page);
  }
}

export async function runChecks(opts) {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  try {
    const helper = await browser.newPage();
    const [d, m] = await Promise.all([
      pass(browser, helper, opts, 1440), pass(browser, helper, opts, 375),
    ]);
    const tours = { 1440: d.tour, 375: m.tour };
    const res = [
      C.voidsResult(tours), C.sizesResult(tours), C.ratioResult(tours),
      C.overflowResult(tours), C.statesResult(d.states),
      C.coveredResult(tours), C.placeholderResult(tours),
      C.firstFrameResult({ 1440: d.first, 375: m.first }),
    ];
    if (opts.lang === 'ar') res.push(C.arabicResult(d.font, d.bidi, d.rtl));
    res.push(C.timingResult(d.timing));
    return res;
  } finally {
    await browser.close();
  }
}
