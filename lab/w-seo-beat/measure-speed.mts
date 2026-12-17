// Speed and Core Web Vitals of one page, in one real Chromium, phone
// size, no throttling, same machine and hour for every site. A lab
// reading of one visit, not field data.
import { createRequire } from "node:module";
const { chromium } = createRequire(new URL(
  "../../packages/site-look/package.json", import.meta.url))(
  "playwright-core");
import { marketingReadVitals, marketingVitalsBands }
  from "../../packages/site-look/src/vitals";

const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
  isMobile: true, hasTouch: true, userAgent: "Mozilla/5.0 (Linux; Android "
  + "14; Pixel 8) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36" };

export async function measureSpeed(url: string, exe: string) {
  const b = await chromium.launch({ executablePath: exe,
    args: ["--no-sandbox"] });
  try {
    const ctx = await b.newContext(PHONE);
    const page = await ctx.newPage();
    let bytes = 0; let reqs = 0;
    page.on("response", async (r) => {
      reqs++;
      bytes += Number(r.headers()["content-length"] ?? 0);
    });
    await page.goto(url, { waitUntil: "load", timeout: 45000 });
    const v = await page.evaluate(marketingReadVitals, 3500);
    const nav = await page.evaluate(() => {
      const n = performance.getEntriesByType("navigation")[0] as
        PerformanceNavigationTiming;
      const p = performance.getEntriesByName("first-contentful-paint")[0];
      return { fcp: p ? p.startTime : 0, load: n.loadEventEnd };
    });
    return { url, ...v, bands: marketingVitalsBands(v),
      fcpMs: Math.round(nav.fcp), loadMs: Math.round(nav.load),
      requests: reqs, transferKb: Math.round(bytes / 1024) };
  } catch (e) { return { url, error: String((e as Error).message) }; }
  finally { await b.close(); }
}
