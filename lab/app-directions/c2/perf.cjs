// node perf.cjs -> perf/summary.json + perf/summary.md (trace not kept)
// Chrome trace + in-page frame timing, 6 s on the home screen, phone
// viewport, 4x CPU throttling. Software GL here: relative, not a device.
const { chromium } = require("playwright");
const fs = require("node:fs");
const dir = __dirname + "/perf";
const RATE = Number(process.argv[2] || 4);
const DPR = Number(process.argv[3] || 3);
const TAG = process.argv[4] || "phone-throttled";
(async () => {
  const b = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });
  const ctx = await b.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: DPR,
  });
  const p = await ctx.newPage();
  const cdp = await ctx.newCDPSession(p);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: RATE });
  await b.startTracing(p, {
    path: dir + "/trace.json",
    categories: [
      "devtools.timeline",
      "disabled-by-default-devtools.timeline.frame",
    ],
  });
  await p.goto("http://localhost:5188/?lang=ar#/home");
  await p.waitForTimeout(1200);
  const r = await p.evaluate(
    () =>
      new Promise((res) => {
        const d = [];
        let last = performance.now();
        const t0 = last;
        const f = (n) => {
          d.push(n - last);
          last = n;
          if (n - t0 < 6000) requestAnimationFrame(f);
          else res(d);
        };
        requestAnimationFrame(f);
      }),
  );
  await b.stopTracing();
  const s = r.slice(5).sort((a, c) => a - c),
    q = (x) => s[Math.floor(s.length * x)];
  const info = await p.evaluate(() => window.__mf.scene.stats());
  const out = { tag: TAG, cpuRate: RATE, dpr: DPR, drawCalls: info.calls,
    triangles: info.triangles,
    frames: s.length,
    p50: q(0.5),
    p95: q(0.95),
    p99: q(0.99),
    over16_7: s.filter((x) => x > 16.7).length,
    fps: 1000 / (s.reduce((a, c) => a + c, 0) / s.length),
  };
  fs.writeFileSync(`${dir}/summary-${TAG}.json`, JSON.stringify(out, null, 2));
  fs.rmSync(dir + "/trace.json", { force: true });
  console.log(out);
  await b.close();
})();
