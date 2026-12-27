// Orchestrates the bar checks: one pass per width, then the results.
// The caller gives the browser (a locked one in production, a plain
// one for the CLI); nothing here launches or closes it.
import { launchQuiet }
  from '../../../site-look/src/quiet-build.mjs';
import { DESK, isPhoneWidth, pageHeight, SITE_WIDTHS, someWidths }
  from '../../../contract/src/site-widths.mjs';
import { tour } from './tour.mjs';
import { runStates } from './states.mjs';
import { ensureArabic, fontCheck, bidiCheck } from './arabic.mjs';
import { firstFrame } from './page-ui.mjs';
import * as C from './checks.mjs';

/** The settled widths, narrow to wide (never list L8). */
export const WIDTHS = SITE_WIDTHS;
// The quick form: one desktop and one phone.
const TWO = someWidths(390, 1440);
const PASSES_AT_ONCE = 3;

export const viewportOf = (w) =>
  ({ width: w, height: pageHeight(w, w < 768 ? 812 : 900) });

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

/** Where the one-time checks run: 1440 if asked, else the widest
 *  desktop width, else the widest. */
export function extrasWidth(widths) {
  if (widths.includes(DESK)) return DESK;
  const wide = widths.filter((w) => w >= 1024);
  return Math.max(...(wide.length ? wide : widths));
}

async function open(browser, opts, width) {
  const vp = viewportOf(width);
  const ctx = await browser.newContext({
    viewport: vp, isMobile: isPhoneWidth(width), bypassCSP: true,
    locale: opts.lang === 'ar' ? 'ar-AE' : 'en-AE', deviceScaleFactor: 1,
    ...(opts.context || {}),
  });
  const page = await ctx.newPage();
  if (opts.prepare) await opts.prepare(ctx, page);
  await page.addInitScript(TIMING_INIT);
  await page.goto(opts.url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForLoadState('networkidle', { timeout: 8000 })
    .catch(() => {});
  await page.waitForTimeout(1200);
  return { ctx, page, vp };
}

const MAX_PICTURE = 1_500_000;

// The first screen; a PNG, or a JPEG when the PNG is too heavy.
async function picture(page) {
  const png = await page.screenshot({ type: 'png' });
  if (png.length <= MAX_PICTURE) return { bytes: png, ext: 'png' };
  const jpg = await page.screenshot({ type: 'jpeg', quality: 70 });
  return { bytes: jpg, ext: 'jpg' };
}

async function pass(browser, helper, opts, width, extra) {
  const { ctx, page, vp } = await open(browser, opts, width);
  try {
    const out = { width, timing: null, rtl: true };
    if (opts.lang === 'ar') out.rtl = await ensureArabic(page);
    out.timing = await page.evaluate(() => window.__bc);
    out.first = await page.evaluate(firstFrame);
    out.picture = await picture(page);
    out.tour = await tour(page, helper, vp, opts.onShot);
    if (extra) await extras(page, opts, out);
    return out;
  } finally {
    await ctx.close();
  }
}

async function extras(page, opts, out) {
  await page.evaluate(() => window.scrollTo(0, 0));
  out.states = await runStates(page);
  if (opts.lang === 'ar') {
    out.font = await fontCheck(page);
    out.bidi = await bidiCheck(page);
  }
}

async function pool(items, size, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next;
      next += 1;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: size }, worker));
  return out;
}

export function resultsOf(passes, widths, lang) {
  const key = extrasWidth(widths);
  const x = passes.find((p) => p.width === key);
  const tours = Object.fromEntries(passes.map((p) => [p.width, p.tour]));
  const firsts = Object.fromEntries(passes.map((p) => [p.width, p.first]));
  const res = [
    C.voidsResult(tours), C.sizesResult(tours), C.ratioResult(tours),
    C.overflowResult(tours), C.statesResult(x.states),
    C.coveredResult(tours), C.placeholderResult(tours),
    C.firstFrameResult(firsts),
  ];
  if (lang === 'ar') res.push(C.arabicResult(x.font, x.bidi, x.rtl));
  res.push(C.timingResult(x.timing));
  return res;
}

/** Runs every pass; returns `{ results, pictures }` where a picture is
 *  the first screen at one width (`bytes` and its `ext`). */
export async function runBar(browser, opts) {
  const widths = [...new Set(opts.widths || TWO)]
    .sort((a, b) => a - b);
  const key = extrasWidth(widths);
  const helper = await browser.newPage();
  try {
    const passes = await pool(widths, PASSES_AT_ONCE,
      (w) => pass(browser, helper, opts, w, w === key));
    return { results: resultsOf(passes, widths, opts.lang),
      pictures: passes.map((p) => ({ width: p.width, ...p.picture })) };
  } finally {
    await helper.close().catch(() => {});
  }
}

/** The CLI's form: its own browser, the old two widths. */
export async function runChecks(opts) {
  const { createRequire } = await import('node:module');
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const browser = await launchQuiet(chromium);
  try {
    const widths = opts.widths || TWO;
    return (await runBar(browser, { ...opts, widths })).results;
  } finally {
    await browser.close();
  }
}
