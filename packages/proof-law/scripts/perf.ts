// Throttled phone profile (CPU 4x, 1.6 Mbps down, 150 ms RTT, 390x844):
// LCP and CLS per page and language, then INP from clicks and keys.
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium, type Page } from "playwright-core";
import { serve } from "../../site-judge/src/server";
import { OUT } from "./build";

const out = process.argv[2] ?? "../../.cache/proof-law";
const PAGES = ["", "expertise.html", "insights/supply-agreements.html"];

const WATCH = `window.__m={lcp:0,cls:0,ev:{}};
new PerformanceObserver(l=>{for(const e of l.getEntries())__m.lcp=e.startTime})
.observe({type:"largest-contentful-paint",buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries())
if(!e.hadRecentInput)__m.cls+=e.value}).observe({type:"layout-shift",
buffered:true});
new PerformanceObserver(l=>{for(const e of l.getEntries()){
if(e.interactionId)__m.ev[e.interactionId]=Math.max(
__m.ev[e.interactionId]||0,e.duration)}}).observe({type:"event",
durationThreshold:16,buffered:true});`;

async function throttle(pg: Page): Promise<void> {
  const c = await pg.context().newCDPSession(pg);
  await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await c.send("Network.enable");
  await c.send("Network.emulateNetworkConditions", { offline: false,
    latency: 150, downloadThroughput: 1.6e6 / 8,
    uploadThroughput: 750e3 / 8 });
}

async function interact(pg: Page): Promise<void> {
  for (const sel of ["a.mark", ".nav a:nth-child(3)", "a.btn", ".toc a",
    ".row", "body"]) {
    const el = pg.locator(sel).first();
    if (!(await el.count())) continue;
    // in-page and bare clicks only: do not leave the page
    const href = await el.getAttribute("href").catch(() => null);
    if (href && !href.startsWith("#")) continue;
    await el.click({ timeout: 2000 }).catch(() => undefined);
    await pg.waitForTimeout(150);
  }
  for (let i = 0; i < 6; i++) { await pg.keyboard.press("Tab");
    await pg.waitForTimeout(60); }
  await pg.keyboard.press("PageDown");
  await pg.waitForTimeout(300);
}

const srv = await serve(OUT);
const b = await chromium.launch({ executablePath:
  "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const rows: string[] = [];
const worst: Record<string, number> = {};
for (const lang of ["en", "ar"]) {
  for (const p of PAGES) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3, isMobile: true, hasTouch: true });
    const pg = await ctx.newPage();
    await pg.addInitScript(WATCH);
    await throttle(pg);
    await pg.goto(`${srv.url}${lang === "ar" ? "ar/" : ""}${p}`,
      { waitUntil: "load" });
    await pg.waitForTimeout(2500);
    await interact(pg);
    const m = await pg.evaluate(() => (window as unknown as { __m: {
      lcp: number; cls: number; ev: Record<string, number> } }).__m);
    const inp = Math.max(0, ...Object.values(m.ev));
    rows.push(`| ${lang} /${p} | ${Math.round(m.lcp)} | ` +
      `${m.cls.toFixed(4)} | ${inp} |`);
    worst[lang + "/" + p] = inp;
    await ctx.close();
  }
}
await b.close(); await srv.close();
const md = "| page | LCP ms | CLS | worst INP ms |\n|---|---|---|---|\n" +
  rows.join("\n") + "\n";
mkdirSync(out, { recursive: true });
writeFileSync(`${out}/perf.md`, md);
console.log(md);
