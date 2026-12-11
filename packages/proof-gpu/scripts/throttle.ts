// Throttled phone profile the judge does not yet run: 390x844, CPU 4x,
// 1.6 Mbps down, 150 ms RTT. Measures LCP, CLS and INP (a click and a
// key press, events of 16 ms or more) for each language and browser.
import { join } from "node:path";
import { chromium } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";
import { serve } from "../../site-judge/src/server";
import { DIST, buildSite, root } from "./build";

const OBS = `window.__m={lcp:0,cls:0,ev:[]};
new PerformanceObserver(l=>{for(const e of l.getEntries())__m.lcp=e.startTime})
.observe({type:'largest-contentful-paint',buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())
if(!e.hadRecentInput)__m.cls+=e.value}).observe({type:'layout-shift',
buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())
__m.ev.push(e.duration)}).observe({type:'event',buffered:true,
durationThreshold:16});`;

await buildSite();
const srv = await serve(DIST);
const exes = { webgl2: findChromium()!,
  webgpu: join(root, "scripts", "chromium-gpu.sh") };
for (const [name, exe] of Object.entries(exes)) {
  const b = await chromium.launch({ executablePath: exe,
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  for (const lang of ["en", "ar"]) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 },
      isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await c.addInitScript(OBS);
    const p = await c.newPage();
    const cdp = await c.newCDPSession(p);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false,
      latency: 150, downloadThroughput: 200000, uploadThroughput: 94000 });
    await p.goto(new URL(`?lang=${lang}`, srv.url).toString());
    await p.waitForLoadState("load");
    await p.waitForTimeout(4000);
    await p.tap(".hero .btn").catch(() => undefined);
    await p.waitForTimeout(500);
    await p.evaluate(() => scrollTo(0, 0));
    await p.keyboard.press("Tab");
    await p.keyboard.press("Tab");
    await p.keyboard.press("Enter");
    await p.waitForTimeout(1500);
    const m = await p.evaluate(() => (window as never as { __m: {
      lcp: number; cls: number; ev: number[] } }).__m);
    const rung = await p.evaluate(() => document.querySelector(
      "[data-field]")!.getAttribute("data-gpu-rung"));
    console.log(name, lang, rung, "LCP", Math.round(m.lcp), "CLS",
      m.cls.toFixed(4), "INP", m.ev.length ? Math.max(...m.ev) : "none (<16)",
      "events", m.ev.length);
    await c.close();
  }
  await b.close();
}
await srv.close();
