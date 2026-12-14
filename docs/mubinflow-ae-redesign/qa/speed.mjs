// Phone lab speed: usage node speed.mjs <url> [runs]
// Mobile 390x844, 4x CPU slowdown, 1.6 Mbps / 150 ms (slow 4G-like).
import { createRequire } from "node:module";
const req = createRequire(
  process.env.PW_FROM ||
    new URL("../../../packages/arabic-check/package.json",
    import.meta.url).pathname,
);
const { chromium } = req("playwright-core");
const url = process.argv[2];
const runs = Number(process.argv[3] || 3);
const exe = process.env.CHROME || "/usr/bin/google-chrome";
const out = [];
for (let i = 0; i < runs; i++) {
  const b = await chromium.launch({
    executablePath: exe,
    args: process.env.GL
      ? [
          "--use-angle=swiftshader",
          "--enable-unsafe-swiftshader",
          "--ignore-gpu-blocklist",
        ]
      : [],
  });
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const p = await ctx.newPage();
  const c = await ctx.newCDPSession(p);
  await c.send("Network.enable");
  await c.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: 1.6e6 / 8,
    uploadThroughput: 750e3 / 8,
  });
  await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  let bytes = 0,
    reqs = 0;
  c.on("Network.loadingFinished", (e) => {
    bytes += e.encodedDataLength;
    reqs++;
  });
  await p.addInitScript(() => {
    window.__m = { lcp: 0, cls: 0, lt: 0 };
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__m.lcp = e.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        if (!e.hadRecentInput) window.__m.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        window.__m.lt += Math.max(0, e.duration - 50);
    }).observe({ type: "longtask", buffered: true });
  });
  await p.goto(url, { waitUntil: "load", timeout: 90000 });
  await p.waitForTimeout(Number(process.env.WAIT || 2500));
  const m = await p.evaluate(() => {
    const n = performance.getEntriesByType("navigation")[0];
    const fcp = performance.getEntriesByName("first-contentful-paint")[0];
    return {
      ...window.__m,
      fcp: fcp ? fcp.startTime : 0,
      load: n.loadEventEnd,
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    };
  });
  out.push({
    lcp: Math.round(m.lcp),
    fcp: Math.round(m.fcp),
    cls: +m.cls.toFixed(3),
    tbt: Math.round(m.lt),
    load: Math.round(m.load),
    kb: Math.round(bytes / 1024),
    reqs,
    overflow: m.sw > m.cw,
  });
  await b.close();
}
const med = (k) =>
  out.map((o) => o[k]).sort((a, b) => a - b)[Math.floor(out.length / 2)];
console.log(
  JSON.stringify(
    {
      url,
      runs: out,
      median: {
        lcp: med("lcp"),
        fcp: med("fcp"),
        cls: med("cls"),
        tbt: med("tbt"),
        load: med("load"),
        kb: med("kb"),
        reqs: med("reqs"),
      },
    },
    null,
    1,
  ),
);
