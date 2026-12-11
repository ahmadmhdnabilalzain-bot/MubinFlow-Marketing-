// Throttled phone run: LCP, CLS and worst INP per page and language.
// Phone 390x844, CPU 4x, 1.6 Mbps down, 150 ms RTT.
// Run: pnpm tsx scripts/measure.ts   (builds nothing; needs dist/)
import { chromium, type Page } from "playwright-core";
import { createServer } from "node:http";
import { readFileSync, statSync } from "node:fs";
import { extname, join, resolve } from "node:path";

const dist = resolve(import.meta.dirname, "..", "dist");
const TYPES: Record<string, string> = { ".html": "text/html",
  ".css": "text/css", ".js": "text/javascript", ".woff2": "font/woff2" };
const PAGES = ["", "services/", "doctors/", "book/"];

const INIT = `window.__m = { lcp: 0, cls: 0, inp: 0 };
new PerformanceObserver((l) => { for (const e of l.getEntries())
  window.__m.lcp = e.startTime; })
  .observe({ type: "largest-contentful-paint", buffered: true });
new PerformanceObserver((l) => { for (const e of l.getEntries())
  if (!e.hadRecentInput) window.__m.cls += e.value; })
  .observe({ type: "layout-shift", buffered: true });
new PerformanceObserver((l) => { for (const e of l.getEntries())
  if (window.__on) window.__m.inp = Math.max(window.__m.inp, e.duration); })
  .observe({ type: "event", durationThreshold: 16, buffered: true });`;

async function interact(page: Page, book: boolean): Promise<void> {
  // Count only our own input, not the harness hover during load.
  await page.evaluate("window.__on = true");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.mouse.click(5, 300);
  if (!book) { await page.mouse.wheel(0, 600); return; }
  await page.fill("#f-name", "Aisha Khan");
  await page.click("#submit");
  await page.fill("#f-mobile", "050 123 4567");
  await page.selectOption("#f-service", "checkup");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(500);
}

const srv = createServer((q, r) => {
  let f = join(dist, new URL(q.url ?? "/", "http://x").pathname);
  try {
    if (statSync(f).isDirectory()) f = join(f, "index.html");
    r.writeHead(200, { "content-type": TYPES[extname(f)] ?? "text/plain" });
    r.end(readFileSync(f));
  } catch { r.writeHead(404).end("nf"); }
}).listen(0);
const base = `http://127.0.0.1:${(srv.address() as { port: number }).port}`;
const browser = await chromium.launch({ args: ["--no-sandbox"] });
const rows: string[] = [];
for (const lang of ["", "ar/"]) {
  for (const pg of PAGES) {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 }, isMobile: true,
      hasTouch: true, deviceScaleFactor: 2 });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", { offline: false,
      latency: 150, downloadThroughput: 1.6e6 / 8,
      uploadThroughput: 0.75e6 / 8 });
    await page.addInitScript(INIT);
    await page.goto(`${base}/${lang}${pg}`, { waitUntil: "load" });
    await page.waitForTimeout(1500);
    await interact(page, pg === "book/");
    const m = await page.evaluate("window.__m") as
      { lcp: number; cls: number; inp: number };
    rows.push(`| /${lang}${pg} | ${Math.round(m.lcp)} | `
      + `${m.cls.toFixed(4)} | ${Math.round(m.inp)} |`);
    await ctx.close();
  }
}
console.log("| page | LCP ms | CLS | worst INP ms |\n|---|---|---|---|");
console.log(rows.join("\n"));
await browser.close();
srv.close();
