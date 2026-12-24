// The browser reads the site QA gate does not do, on every page: no
// sideways scroll from 320 to 1920 px, and the paint and layout-shift
// budget (LEDGER 4tc) on a phone width. Free: no model.
import { PHONE, SIDEWAYS, SITE_WIDTHS, pageHeight, someWidths }
  from '../../../packages/contract/src/site-widths.mjs';
import { sideways }
  from '../../../packages/contract/src/site-overflow.mjs';
import { all } from '../site-all.mjs';
import { launchQa } from '../site-qa.mjs';
import { serve } from '../site-qa-serve.mjs';
import { smallType, TYPE_FLOOR } from './pages/type-size.mjs';
import { readText, textFaults } from './pages/unseen.mjs';
import { pageScreens, repeatFaults } from './screen-gates.mjs';

export const WIDTHS = SITE_WIDTHS.filter((w) => w !== SIDEWAYS);
export const BUDGET = { lcp: 2500, cls: 0.1 };
// where product text in a picture is measured
export const TYPE_WIDTHS = someWidths(768, 1440);
// where every word is looked for: a phone and a computer
export const TEXT_WIDTHS = someWidths(390, 1440);

const WATCH = `window.__lcp=0;window.__cls=0;try{new PerformanceObserver(
(l)=>{for(const e of l.getEntries())window.__lcp=e.startTime}).observe(
{type:'largest-contentful-paint',buffered:true});new PerformanceObserver(
(l)=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__cls+=
e.value}).observe({type:'layout-shift',buffered:true})}catch(e){}`;

/** How far the page scrolls sideways, and the innermost elements that
 * reach past its edge: a fault that names its cause can be mended. */
async function overflowOf(page, width, height = 900) {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(80);
  const { by: over } = await page.evaluate(sideways, width);
  return page.evaluate(({ over, width }) => {
    const root = document.documentElement;
    if (over <= 1) return { over, by: [] };
    const rtl = getComputedStyle(root).direction === 'rtl';
    const past = [...document.querySelectorAll('body *')].filter((e) => {
      const b = e.getBoundingClientRect();
      return b.width && (rtl ? b.left < -1 - scrollX
        : b.right > width + 1 - scrollX);
    });
    const inner = past.filter((e) => !past.some((x) => x !== e
      && e.contains(x)));
    return { over, by: inner.slice(0, 3).map((e) =>
      `${e.localName}.${e.getAttribute('class') ?? ''}`) };
  }, { over, width });
}

async function readPage(browser, url, known) {
  const ctx = await browser.newContext({ viewport: { width: PHONE,
    height: 844 }, isMobile: true });
  try {
    const page = await ctx.newPage();
    await page.addInitScript(WATCH);
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(600);
    const lab = await page.evaluate(() => ({ lcp: Math.round(window.__lcp),
      cls: Math.round(window.__cls * 1000) / 1000 }));
    const faults = [];
    if (lab.lcp > BUDGET.lcp) faults.push(`largest paint ${lab.lcp} ms is `
      + `over ${BUDGET.lcp}`);
    if (lab.cls > BUDGET.cls) faults.push(`layout shift ${lab.cls} is over `
      + BUDGET.cls);
    for (const w of WIDTHS) {
      const { over, by } = await overflowOf(page, w);
      if (over > 1) faults.push(`${w} px: scrolls sideways by ${over} px${
        by.length ? ` (${by.join(', ')})` : ''}`);
      if (TEXT_WIDTHS.includes(w)) {
        faults.push(...textFaults(await page.evaluate(readText), `${w} px`));
      }
      if (TYPE_WIDTHS.includes(w)) {
        const small = await page.evaluate(smallType, TYPE_FLOOR);
        faults.push(...small.map((s) => `${w} px: ${s}`));
      }
    }
    const side = await overflowOf(page, SIDEWAYS,
      pageHeight(SIDEWAYS, 900));
    if (side.over > 1) faults.push(`sideways phone: scrolls sideways by ${
      side.over} px (${side.by.join(', ')})`);
    const screens = await pageScreens(page, known);
    return { lab, faults: [...faults, ...screens.faults], ids: screens.ids };
  } finally { await ctx.close(); }
}

/** { faults: Map file -> [..], lab: Map file -> {lcp, cls} }. */
/** `repeats` false: a staged home with no product stories shows every
 * signed screen, so a product page has none of its own to show. */
export async function layoutFaults(dir, files, known, { repeats = true }
  = {}) {
  const site = await serve(dir);
  let browser;
  const faults = new Map();
  const lab = new Map();
  const screens = new Map();
  try {
    browser = await launchQa();
    for (const f of files) {
      const r = await readPage(browser, `${site.origin}/${f}`,
        known);
      faults.set(f, r.faults);
      lab.set(f, r.lab);
      screens.set(f, r.ids);
    }
    for (const [f, again] of repeats ? repeatFaults(screens) : []) {
      faults.set(f, [...faults.get(f), ...again]);
    }
  } finally { await browser?.close(); await site.close(); }
  return { faults, lab };
}

/** Runs `job` over `items`, `n` at a time, keeping the order. */
export async function pool(items, n, job) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next;
      next += 1;
      out[i] = await job(items[i], i);
    }
  };
  // the jobs may be paid seats: one failing waits for the others
  await all(Array.from({ length: Math.min(n, items.length) }, worker));
  return out;
}
