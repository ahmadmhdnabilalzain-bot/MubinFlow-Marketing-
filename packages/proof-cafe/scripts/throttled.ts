// A throttled phone run: 390 by 844, CPU 4x slower, 1.6 Mbps down,
// 150 ms round trip. Measures LCP, CLS and INP (click and key press)
// on each page in both languages. site-judge does not do this yet.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { serve } from "../../site-judge/src/server";
import { DEFAULT_OUT } from "./build";

const WATCH = `(() => { const w = window.__m = { lcp: 0, cls: 0, inp: 0 };
 new PerformanceObserver((l) => { for (const e of l.getEntries())
   w.lcp = e.startTime; }).observe({ type: "largest-contentful-paint",
   buffered: true });
 new PerformanceObserver((l) => { for (const e of l.getEntries())
   if (!e.hadRecentInput) w.cls += e.value; }).observe({ type:
   "layout-shift", buffered: true });
 new PerformanceObserver((l) => { for (const e of l.getEntries())
   if (e.interactionId) w.inp = Math.max(w.inp, e.duration); })
   .observe({ type: "event", durationThreshold: 16, buffered: true });
})()`;

async function inputs(p: Page): Promise<void> {
  await p.waitForTimeout(2500);
  const btn = p.locator(".btn-primary").first();
  await btn.focus();
  await p.keyboard.press("Tab");
  await p.keyboard.press("Shift+Tab");
  const f = p.locator("[data-filter]");
  if (await f.count()) { await f.nth(1).click(); await f.nth(0).click(); }
  else await p.locator(".nav a").nth(1).hover();
  await p.waitForTimeout(500);
}

const out = join(import.meta.dirname, "..", ".cache");
mkdirSync(out, { recursive: true });
const srv = await serve(DEFAULT_OUT);
const b = await chromium.launch({ executablePath: findChromium()!,
  args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const rows: Record<string, unknown>[] = [];
for (const lang of ["", "ar/"]) {
  for (const f of ["index", "menu", "visit"]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 },
      isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await ctx.addInitScript(WATCH);
    const p = await ctx.newPage();
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false,
      latency: 150, downloadThroughput: (1.6 * 1e6) / 8,
      uploadThroughput: (750 * 1e3) / 8 });
    await p.goto(`${srv.url}${lang}${f}.html`, { waitUntil: "load" });
    await inputs(p);
    const m = await p.evaluate("window.__m") as Record<string, number>;
    rows.push({ page: `${lang}${f}`, lcpMs: Math.round(m.lcp!),
      cls: +m.cls!.toFixed(4), inpMs: Math.round(m.inp!) });
    await ctx.close();
  }
}
console.table(rows);
writeFileSync(join(out, "throttled.json"), JSON.stringify(rows, null, 2));
await b.close(); await srv.close();
