// Core Web Vitals of a page as one visit read them: largest
// contentful paint, layout shift and the first byte, by the browser's
// own observers, and the band each falls in (thresholds from
// web.dev/vitals: LCP good up to 2500 ms, poor over 4000; CLS good up
// to 0.1, poor over 0.25; TTFB good up to 800 ms, poor over 1800).
// A lab reading of one visit; it is not field data and does not say a
// search engine ranks the page by it.

export type MarketingBand = "good" | "needs work" | "poor";
export interface MarketingVitals { lcpMs: number | null; cls: number;
  ttfbMs: number }
export interface MarketingVitalsBands { lcp: MarketingBand | null;
  cls: MarketingBand; ttfb: MarketingBand }

const band = (v: number, good: number, poor: number): MarketingBand =>
  v <= good ? "good" : v <= poor ? "needs work" : "poor";

/** The band of each reading. A page with no LCP entry has no band. */
export function marketingVitalsBands(v: MarketingVitals):
  MarketingVitalsBands {
  return { lcp: v.lcpMs === null ? null : band(v.lcpMs, 2500, 4000),
    cls: band(v.cls, 0.1, 0.25), ttfb: band(v.ttfbMs, 800, 1800) };
}

/** Runs in the page: waits `ms` (default 3000) for the observers,
 * then reads. It writes nothing to the page. */
export const marketingReadVitals = (ms = 3000) =>
  new Promise<MarketingVitals>((resolve, reject) => {
    const nav = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    if (!nav) { reject(new Error("the browser gave no navigation timing"));
      return; }
    let lcp: number | null = null; let cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) {
      lcp = e.startTime; } }).observe({ type: "largest-contentful-paint",
      buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) {
      const s = e as PerformanceEntry & { value: number;
        hadRecentInput: boolean };
      if (!s.hadRecentInput) cls += s.value; } }).observe({
      type: "layout-shift", buffered: true });
    setTimeout(() => resolve({ lcpMs: lcp === null ? null : Math.round(lcp),
      cls: Math.round(cls * 1000) / 1000,
      ttfbMs: Math.round(nav.responseStart) }), ms);
  });
