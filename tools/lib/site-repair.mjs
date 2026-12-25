// What the build measures and mends before it keeps a page
// (W-WEB-FIX-SITE): the page is opened at 390 and 1440 px, the controls
// under 44 px or too close, the text below its contrast and the pictures
// are read, and the repairs are written as CSS for the page. The visuals
// are never touched: no block, motion or film is removed or changed.
import path from 'node:path';
import { someWidths }
  from '../../packages/contract/src/site-widths.mjs';
import { launchQa } from './site-qa.mjs';
import { serve } from './site-qa-serve.mjs';
import { readFixes, readPictures, readText } from './site-qa-read.mjs';
import { contrastMends } from './site-qa-more.mjs';

const WIDTHS = someWidths(390, 1440);

/** { fixes, text, pictures, look } of one page file in the folder. */
export async function measurePage(dir, file) {
  const site = await serve(dir);
  const browser = await launchQa();
  const out = { fixes: [], text: [], pictures: {}, look: null };
  try {
    for (const width of WIDTHS) {
      const ctx = await browser.newContext({ viewport: { width,
        height: 900 }, ...(width < 500 ? { isMobile: true } : {}) });
      const page = await ctx.newPage();
      // `file` is relative to the folder: a page in /ar/ opens there
      await page.goto(`${site.origin}/${file.split(path.sep).join('/')}`);
      await page.waitForFunction(() => !window.__mf || window.__mf.done,
        null, { timeout: 15000 }).catch(() => null);
      await page.evaluate(() => document.getAnimations().forEach((a) => {
        try { a.finish(); } catch { /* endless */ } }));
      await page.waitForTimeout(150);
      out.fixes.push(await page.evaluate(readFixes));
      const text = await page.evaluate(readText);
      out.text.push(text);
      for (const p of await page.evaluate(readPictures)) {
        const was = out.pictures[p.src];
        out.pictures[p.src] = { top: Math.min(was?.top ?? 1e9, p.top),
          fold: p.fold, mount: p.mount, area: Math.max(was?.area ?? 0,
            p.area ?? 0) };
      }
      out.look ??= { bg: text.bg, fg: text.text };
      await ctx.close();
    }
  } finally { await browser.close(); await site.close(); }
  return out;
}

const px = (n) => `${Math.round(n * 100) / 100}px`;

/** The repair rules for a measure; one rule a line, none past 80. */
export function repairRules(m) {
  const rules = new Map();
  const add = (sel, prop, val) => {
    const decls = rules.get(sel) ?? new Map();
    const was = parseFloat(decls.get(prop));
    // a margin asked for twice keeps the larger
    if (!(was >= parseFloat(val))) decls.set(prop, val);
    rules.set(sel, decls);
  };
  for (const f of m.fixes) {
    for (const s of f.small) {
      add(s.sel, 'min-block-size', '44px');
      add(s.sel, 'min-inline-size', '44px');
      if (s.display === 'inline') {
        add(s.sel, 'display', 'inline-flex');
        add(s.sel, 'align-items', 'center');
      }
    }
    for (const c of f.close) {
      add(c.a, c.axis === 'x' ? 'margin-inline-end' : 'margin-block-end',
        px(c.end + 8 - c.d));
    }
  }
  for (const t of m.text) {
    for (const x of contrastMends(t)) add(x.sel, 'color',
      `${x.color} !important`);
  }
  return [...rules].map(([sel, d]) => `${sel}{${[...d].map(([k, v]) =>
    `${k}:${v}`).join(';')}}`);
}
