// The bar checks, as one entry for the package and the CLI: the base
// bar (run.mjs) plus the design gates (5bb, 4gv, 4jg) and the two
// release gates (4el, 4iq).
import { launchQuiet }
  from '../../../site-look/src/quiet-build.mjs';
import { createRequire } from 'node:module';
import { runBar as baseBar, viewportOf } from './run.mjs';
import { DESK, PHONE, someWidths }
  from '../../../contract/src/site-widths.mjs';
import { inPage } from './arabic.mjs';
import * as C from './checks.mjs';
import { richMediaResult, scanRich } from './rich-media.mjs';

export { runChecks as baseChecks, resultsOf, extrasWidth, viewportOf, WIDTHS }
  from './run.mjs';
export { parseArgs, formatText, formatJson, exitCode } from './report.mjs';

// 5bb: main content within 2.5 s; no curtain still covers it (4sh).
export const LCP_BUDGET = 2500;
const scan = (page, fn, arg) => inPage(page, fn, C.SCAN_HELPERS, arg);

async function visit(browser, opts, ctxOpts, wait) {
  const ctx = await browser.newContext({ bypassCSP: true, deviceScaleFactor: 1,
    locale: opts.lang === 'ar' ? 'ar-AE' : 'en-AE', ...ctxOpts,
    ...(opts.context || {}) });
  const page = await ctx.newPage();
  if (opts.prepare) await opts.prepare(ctx, page);
  await page.addInitScript(C.GL_INIT);
  await page.goto(opts.url, { waitUntil: wait, timeout: 60000 });
  return { ctx, page };
}

async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 8000 })
    .catch(() => {});
  await page.waitForTimeout(1200);
}

// The page as a visitor sees it: cover at the 1 s budget, canvas, colours.
async function normalScans(browser, opts) {
  const vp = viewportOf(DESK);
  const { ctx, page } = await visit(browser, opts, { viewport: vp }, 'commit');
  try {
    await page.waitForFunction((t) => performance.now() >= t, LCP_BUDGET,
      { timeout: LCP_BUDGET + 5000 });
    const covers = await scan(page, C.scanCover);
    await settle(page);
    return { covers, canvas: await scan(page, C.scanCanvas),
      colours: await scan(page, C.scanColours),
      rich: await page.evaluate(scanRich) };
  } finally {
    await ctx.close();
  }
}

// Reduced motion on a desktop, and touch on a phone: cursor and still.
async function calmScans(browser, opts) {
  const reduce = await visit(browser, opts, { reducedMotion: 'reduce',
    viewport: viewportOf(DESK) }, 'load');
  try {
    await settle(reduce.page);
    const before = await scan(reduce.page, C.scanCanvas);
    await reduce.page.waitForTimeout(1000);
    const after = await scan(reduce.page, C.scanCanvas);
    return { calm: { ...after, draws: after.draws - before.draws },
      cursor: await scan(reduce.page, C.scanCursor) };
  } finally {
    await reduce.ctx.close();
  }
}

async function touchCursor(browser, opts) {
  const { ctx, page } = await visit(browser, opts, { hasTouch: true,
    isMobile: true, viewport: viewportOf(PHONE) }, 'load');
  try {
    await settle(page);
    return await scan(page, C.scanCursor);
  } finally {
    await ctx.close();
  }
}

/** The design gate results. `opts.brand` false marks a page that is
 *  not a brand page (a policy page), where rich media is only noted. */
export async function runDesign(browser, opts) {
  const n = await normalScans(browser, opts);
  const c = await calmScans(browser, opts);
  const touch = await touchCursor(browser, opts);
  return [richMediaResult(n.rich, n.canvas, opts.brand !== false),
    C.staticFallbackResult(n.canvas, c.calm), C.pureColourResult(n.colours),
    C.preloaderResult(n.covers, LCP_BUDGET),
    C.cursorResult({ 'reduced motion': c.cursor, touch })];
}

/** The base bar plus the design gates, in one run. */
export async function runBar(browser, opts) {
  const base = await baseBar(browser, opts);
  const design = await runDesign(browser, opts);
  return { ...base, results: [...base.results, ...design] };
}

/** The CLI's form: its own browser, the old two widths. */
export async function runChecks(opts) {
  const { chromium } = createRequire(import.meta.url)('playwright-core');
  const browser = await launchQuiet(chromium);
  try {
    const widths = opts.widths || [...someWidths(390, 1440)];
    return (await runBar(browser, { ...opts, widths })).results;
  } finally {
    await browser.close();
  }
}

/** The checks every site_check run must hold before a release. */
export const REQUIRED_CHECKS = ['voids', 'font sizes', 'overflow', 'states',
  'covered controls', 'placeholders', 'first frame', 'timing', 'rich media',
  'static fallback', 'pure white', 'preloader', 'cursor'];

/** Items in checklists/minimum-bar.md, and showcases to compare with. */
export const BAR_ITEMS = 21;
export const BAR_SITES = 3;

/** 4el: problems that stop a release; none means site_check ran clean. */
export function siteCheckProblems(results) {
  if (!Array.isArray(results) || results.length === 0) {
    return ['site_check has not run on this build'];
  }
  const ids = new Set(results.map((x) => x.id));
  return [...REQUIRED_CHECKS.filter((id) => !ids.has(id))
    .map((id) => `site_check holds no "${id}" result`),
  ...results.filter((x) => x.status === 'FAIL')
    .map((x) => `site_check fails "${x.id}": ${x.evidence}`)];
}

/** 4iq: the cold review. `cold` is `{ sites: [3 names], scores:
 *  { "1": ["win"|"tie"|"loss" x3], ... "21": [...] } }`; the candidate
 *  must win or tie every item against every named site. */
export function coldScoreProblems(cold) {
  const sites = (cold && cold.sites) || [];
  const named = new Set(sites.map((s) => String(s).trim()).filter(Boolean));
  const out = [];
  if (named.size !== BAR_SITES || sites.length !== BAR_SITES) {
    out.push(`the cold review names ${BAR_SITES} different showcase sites`);
  }
  for (let i = 1; i <= BAR_ITEMS; i += 1) {
    const row = (cold && cold.scores && cold.scores[i]) || [];
    const ok3 = row.length === BAR_SITES
      && row.every((v) => v === 'win' || v === 'tie');
    if (!ok3) out.push(`item ${i} is not won or tied against all sites`);
  }
  return out;
}

/** 4iq: website-build ships only when site_check is clean and the cold
 *  review beats the showcases; returns every problem found. */
export function buildGateProblems({ results, cold }) {
  return [...siteCheckProblems(results), ...coldScoreProblems(cold)];
}
