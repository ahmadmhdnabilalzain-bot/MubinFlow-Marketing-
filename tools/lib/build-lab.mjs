// The lab figures of a built page (LEDGER 4mg, 4tc): the page is loaded
// once in a lab browser on this machine and its largest paint, layout
// shift and weight are read. They go in the build document's "Build
// and tests" section; nothing is guessed: with no figure the result is
// null and the document is not made.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const LCP = 'window.__lcp = null; try { new PerformanceObserver((l) => {'
  + ' const e = l.getEntries(); const x = e[e.length - 1]; if (x) '
  + 'window.__lcp = x.startTime; }).observe({ type: '
  + '"largest-contentful-paint", buffered: true }); } catch (e) {} '
  + 'window.__cls = 0; try { new PerformanceObserver((l) => { for (const '
  + 'e of l.getEntries()) { if (!e.hadRecentInput) window.__cls += '
  + 'e.value; } }).observe({ type: "layout-shift", buffered: true }); } '
  + 'catch (e) {}';

/** The folder's weight in kilobytes (every file of the build). */
export function weightKb(dir) {
  let n = 0;
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p); else n += fs.statSync(p).size;
    }
  };
  walk(dir);
  return Math.max(1, Math.round(n / 1024));
}

/** { lcpMs, cls, weightKb } of the build's home page, or null. `home` is
 * its address: a whole site's root page only picks the language. */
export async function labOf(dir, home = '/') {
  const page0 = path.join(dir, home.replace(/\/$/, '/index.html'));
  if (!fs.existsSync(page0)) return null;
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.addInitScript(LCP);
    await page.goto(pathToFileURL(page0).href, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const m = await page.evaluate(() => ({ lcp: window.__lcp,
      cls: window.__cls }));
    if (!(m.lcp > 0)) return null;
    return { lcpMs: Math.round(m.lcp), cls: Math.round(m.cls * 1000) / 1000,
      weightKb: weightKb(dir) };
  } catch { return null; } finally { await browser.close(); }
}
