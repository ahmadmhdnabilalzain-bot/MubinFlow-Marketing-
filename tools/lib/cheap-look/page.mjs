// The [code] half of the block: a page is opened as a visitor meets it
// at 1440, 1920 and 390 px and every check is run. Any one broken line
// stops the page; there is no minor and no flag to pass it.
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CHECKS, readList } from './list.mjs';
import { readMore } from './probe-more.mjs';
import { readVisit } from './probe-visit.mjs';
import { initProbe, readLater, readPage } from './probe.mjs';

export const LOOK_WIDTHS = [1440, 1920, 390];
const HEIGHTS = { 1440: 900, 1920: 1080, 390: 844 };

export function launchLook() {
  const { chromium } = createRequire(import.meta.url)('playwright');
  return chromium.launch({ args: ['--no-sandbox'] });
}

/** What counted up or slid between the first look and a later one. */
export function movedBetween(a, b) {
  const out = [];
  for (let i = 0; i < Math.min(a.length, b.length); i += 1) {
    const [x, y] = [a[i], b[i]];
    const num = (s) => /^[\d,.]+[+%]?$/.test(s);
    if (num(x.t) && num(y.t) && x.t !== y.t) out.push({ counted: y.t });
    else if (x.w > 200 && Math.abs(x.x - y.x) > 40) out.push({ slid: x.t
      || `element ${i}` });
  }
  return out;
}

async function factsAt(browser, url, width) {
  const ctx = await browser.newContext({ viewport: { width,
    height: HEIGHTS[width] } });
  try {
    const page = await ctx.newPage();
    await page.addInitScript(initProbe);
    await page.goto(url, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const facts = { ...await page.evaluate(readPage),
      ...await page.evaluate(readMore) };
    const before = await page.evaluate(readLater);
    await page.waitForTimeout(1200);
    facts.later = movedBetween(before, await page.evaluate(readLater));
    Object.assign(facts, await page.evaluate(readVisit));
    facts.shift = await page.evaluate(() => window.__cheap?.shift ?? 0);
    return facts;
  } finally { await ctx.close(); }
}

/** The faults of one facts read: "C10 at 1440 px: where; instead ...". */
export function judgeFacts(facts, width, lines = readList()) {
  const out = [];
  for (const [id, check] of Object.entries(CHECKS)) {
    const where = check(facts);
    if (!where.length) continue;
    const line = lines.find((l) => l.id === id);
    out.push(`cheap look ${id} at ${width} px: ${where.slice(0, 3)
      .join('; ')}; instead ${line.instead}`);
  }
  return out;
}

/** Every fault of the page file at the three widths. `browser` may be
 * passed to share one; else one is opened and closed here. */
export async function lookFaults(file, { browser, widths = LOOK_WIDTHS } = {}) {
  const own = browser ?? await launchLook();
  try {
    const url = /^https?:|^file:/.test(file) ? file
      : pathToFileURL(path.resolve(file)).href;
    const out = [];
    for (const width of widths) {
      out.push(...judgeFacts(await factsAt(own, url, width), width));
    }
    return out;
  } finally { if (!browser) await own.close(); }
}
