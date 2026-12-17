// What the capture measures of the page's speed (LEDGER 4mg): the
// largest paint and the load time of the first view, and the bytes it
// moved. The floor gate scores speed from these, never from a model. The
// page is loaded once in a lab browser on this machine's network, so the
// figures compare sites captured the same way, not real visitors.
import type { Page } from "playwright-core";

/** Runs before the page's own scripts: keeps the latest largest paint. */
export const LCP_SCRIPT = "window.__lcp = null; try { new "
  + "PerformanceObserver((l) => { const e = l.getEntries(); const x = "
  + "e[e.length - 1]; if (x) window.__lcp = x.startTime; }).observe("
  + "{ type: 'largest-contentful-paint', buffered: true }); } catch (e) {} "
  + "window.__cls = 0; try { new PerformanceObserver((l) => { for (const "
  + "e of l.getEntries()) { if (!e.hadRecentInput) window.__cls += "
  + "e.value; } }).observe({ type: 'layout-shift', buffered: true }); } "
  + "catch (e) {}";

export type Measures = { lcpMs: number | null; loadMs: number | null;
  transferKb: number | null; cls: number | null };

const read = () => {
  const w = window as unknown as { __lcp: number | null;
    __cls?: number };
  const nav = performance.getEntriesByType("navigation")[0] as
    PerformanceNavigationTiming | undefined;
  const bytes = performance.getEntriesByType("resource").reduce(
    (a, r) => a + ((r as PerformanceResourceTiming).transferSize || 0),
    nav?.transferSize ?? 0);
  const ms = (v: number | null | undefined) => v === null
    || v === undefined || !(v > 0) ? null : Math.round(v);
  return { lcpMs: ms(w.__lcp), loadMs: ms(nav?.loadEventEnd),
    transferKb: bytes > 0 ? Math.round(bytes / 1024) : null,
    cls: typeof w.__cls === "number" ? Math.round(w.__cls * 1000) / 1000
      : null };
};

/** The measures of the loaded page, or nulls when it will not say. */
export async function readMeasures(page: Page): Promise<Measures> {
  return page.evaluate(read).catch(() => ({ lcpMs: null, loadMs: null,
    transferKb: null, cls: null }));
}
