// Phone profile: 390x844, touch, 4x CPU slowdown, Slow 4G. Reports the
// LCP element and time, CLS, and bytes before and after the canvas.
import { launch, BASE } from './pw.mjs';

const b = await launch();
const out = [];
for (const lang of ['en', 'ar']) {
  for (const q of ['', '?mode=3d']) {
    const ctx = await b.newContext({
      viewport: { width: 390, height: 844 }, hasTouch: true,
      isMobile: true, deviceScaleFactor: 2,
    });
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 150,
      downloadThroughput: (1.6 * 1024 * 1024) / 8,
      uploadThroughput: (750 * 1024) / 8,
    });
    await p.addInitScript(() => {
      window.__m = { lcp: 0, el: '', cls: 0 };
      new PerformanceObserver((l) => {
        const e = l.getEntries().at(-1);
        window.__m.lcp = e.startTime;
        const el = e.element;
        window.__m.el = el ? `${el.tagName}.${el.className}` : '';
      }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => {
        if (!e.hadRecentInput) window.__m.cls += e.value;
      })).observe({ type: 'layout-shift', buffered: true });
    });
    let bytes = 0;
    p.on('response', async (r) => {
      try { bytes += (await r.body()).length; } catch { /* ignore */ }
    });
    await p.goto(`${BASE}/${lang}/${q}`, { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    const early = bytes;
    await p.waitForTimeout(q ? 9000 : 500);
    const m = await p.evaluate(() => ({ ...window.__m,
      cls3d: document.documentElement.classList.contains('has-3d') }));
    out.push({ lang, mode: q || 'default', lcpMs: Math.round(m.lcp),
      lcpEl: m.el, cls: +m.cls.toFixed(4), has3d: m.cls3d,
      kbAtLoad: Math.round(early / 1024), kbTotal: Math.round(bytes / 1024) });
    await ctx.close();
  }
}
console.table(out);
await b.close();
