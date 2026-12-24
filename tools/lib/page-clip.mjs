// A built page must not clip its own text (LEDGER 4kg: tested live).
// The page is opened in Chromium at 320, 390 and 1440 px, left to
// right and right to left; every animation is finished first (a page
// that slides its headline in is read at its resting place); then each
// element that holds text must sit inside the window, be whole inside
// its own boxes and be seen (site-build/pages/unseen.mjs), and the
// page must not scroll sideways. A fault names the width, the direction
// and the words.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { someWidths }
  from '../../packages/contract/src/site-widths.mjs';
import { sideways }
  from '../../packages/contract/src/site-overflow.mjs';
import { readText, textFaults } from './site-build/pages/unseen.mjs';

export const WIDTHS = someWidths(320, 390, 1440);
export const DIRS = ['ltr', 'rtl'];

/** What to measure in the page: the clipped text elements. */
function measure(w) {
  document.getAnimations().forEach((a) => { try { a.finish(); } catch {} });
  const out = [];
  for (const el of document.body.querySelectorAll('*')) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3
      && n.textContent.trim().length > 0);
    if (!own) continue;
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    // inside a box that scrolls or cuts, the word check judges it
    let boxed = false;
    for (let x = el.parentElement; x && x !== document.body;
      x = x.parentElement) {
      boxed ||= getComputedStyle(x).overflowX !== 'visible';
    }
    if (boxed) continue;
    // a menu the reader has not opened waits off the screen
    const shut = (x) => x.matches('[inert]') || (x.id && document
      .querySelector(`[aria-expanded=false][aria-controls~="${x.id}"]`));
    let closed = false;
    for (let x = el; x && x !== document.body; x = x.parentElement) {
      closed ||= Boolean(shut(x));
    }
    if (closed) continue;
    if (r.left < -1 || r.right > w + 1) {
      out.push({ text: el.textContent.trim().slice(0, 40),
        left: Math.round(r.left), right: Math.round(r.right) });
    }
  }
  return { out };
}

/** The faults of one page file; [] when no text is clipped. */
export async function clipFaults(file, d = {}) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  const faults = [];
  try {
    for (const dir of d.dirs ?? DIRS) {
      for (const width of d.widths ?? WIDTHS) {
        const page = await browser.newPage({ viewport: { width,
          height: 900 } });
        await page.goto(`file://${path.resolve(file)}`);
        await page.evaluate((x) => {
          document.documentElement.dir = x;
          if (x === 'rtl') document.documentElement.lang = 'ar';
        }, dir);
        await page.waitForTimeout(150);
        const m = await page.evaluate(measure, width);
        for (const c of m.out) faults.push(`${width} px ${dir}: text `
          + `"${c.text}" is clipped (${c.left} to ${c.right})`);
        faults.push(...textFaults(await page.evaluate(readText),
          `${width} px ${dir}`));
        const across = await page.evaluate(sideways, width);
        if (across.over) {
          faults.push(`${width} px ${dir}: the page scrolls sideways`);
        }
        await page.close();
      }
    }
  } finally { await browser.close(); }
  return faults;
}

export const fileExists = (f) => fs.existsSync(f);
