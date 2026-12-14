// Arabic checks: real Arabic faces, isolated Latin runs.
import { collectArabic, latinRuns, RUN_HELPERS, clickArabic } from
  './page-fns.mjs';
import {
  isArabicFace, stackHasArabicFace, isReordered, LATIN_RUN_SRC,
} from './rules.mjs';

export const ARABIC_SRC = '[\\u0600-\\u06FF\\u0750-\\u077F\\uFB50-\\uFDFF'
  + '\\uFE70-\\uFEFF]';

// Run fn with helper functions declared beside it, inside the page.
export async function inPage(page, fn, helpers, arg) {
  const code = `${helpers.map(String).join('\n')}\nreturn (${fn})(arg);`;
  return page.evaluate(([c, a]) => new Function('arg', c)(a), [code, arg]);
}

// Switch to Arabic if the page is not RTL yet; true when RTL.
export async function ensureArabic(page) {
  const rtl = () => page.evaluate(() => getComputedStyle(document.body)
    .direction === 'rtl');
  if (await rtl()) return true;
  if (await page.evaluate(clickArabic)) {
    await page.waitForTimeout(1500);
  }
  return rtl();
}

async function usedFonts(cdp, id) {
  const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
  const q = await cdp.send('DOM.querySelector', {
    nodeId: root.nodeId, selector: `[data-bc-ar="${id}"]`,
  });
  const r = await cdp.send('CSS.getPlatformFontsForNode', {
    nodeId: q.nodeId,
  });
  return r.fonts.map((f) => f.familyName || f.postScriptName);
}

export async function fontCheck(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const groups = await page.evaluate(collectArabic, ARABIC_SRC);
  const bad = [];
  for (const g of groups) {
    let used = [];
    try {
      used = await usedFonts(cdp, g.id);
    } catch {
      used = [];
    }
    const ok = used.length ? used.some(isArabicFace)
      : stackHasArabicFace(g.stack);
    if (!ok) bad.push({ sample: g.sample, used, stack: g.stack });
  }
  return { groups: groups.length, bad };
}

export async function bidiCheck(page) {
  const arg = { arabic: ARABIC_SRC, run: LATIN_RUN_SRC };
  const runs = await inPage(page, latinRuns, RUN_HELPERS, arg);
  const bad = runs.filter((r) => isReordered(r.prev, r.run, r.next));
  return { runs: runs.length, bad: bad.map((r) => r.text).slice(0, 5),
    count: bad.length };
}
