// The real module in Chromium (software WebGL2), through the lab page.
import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { launchGpu } from "../../../tests/gpu-fixture";

const LAB = new URL("../../../../../lab/cap-map/web-c/bg-liquid/",
  import.meta.url).pathname;
const TYPES: Record<string, string> = { html: "text/html",
  js: "text/javascript", svg: "image/svg+xml" };
let server: Server, base: string, browser: Browser;

beforeAll(async () => {
  server = createServer((q, r) => {
    const f = (q.url ?? "/").split("?")[0]!.replace(/^\/$/, "/index.html");
    try {
      const body = readFileSync(LAB + f);
      r.writeHead(200, { "content-type": TYPES[f.split(".").pop()!] ??
        "text/plain" }).end(body);
    } catch { r.writeHead(404).end(); }
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
  browser = await launchGpu();
});
afterAll(async () => { await browser.close(); server.close(); });

async function open(reduced: boolean, width = 1200) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 },
    reducedMotion: reduced ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  await page.goto(base);
  await page.waitForFunction(() => (window as never as { __liquid: unknown })
    .__liquid);
  await page.evaluate(() => (window as never as { __liquid: { ready:
    Promise<void> } }).__liquid.ready);
  return { ctx, page };
}

describe("liquid backgrounds in Chromium", () => {
  it("run live, draw frames and keep the SVG mask's shape", async () => {
    const { ctx, page } = await open(false);
    await page.waitForTimeout(400);
    const r = await page.evaluate(() => {
      const l = (window as never as { __liquid: { handles: Record<string,
        { plan: { mode: string }; frames(): number }>; masks: Record<string,
        { alpha: Uint8ClampedArray }>; errors: string[] } }).__liquid;
      const set = (id: string) => l.masks[id]!.alpha;
      const cover = (a: Uint8ClampedArray) =>
        a.reduce((n, v) => n + (v > 127 ? 1 : 0), 0) / a.length;
      return { modes: Object.values(l.handles).map((h) => h.plan.mode),
        frames: Object.values(l.handles).map((h) => h.frames()),
        cover: [cover(set("metal-en")), cover(set("metal-ar"))],
        errors: l.errors };
    });
    expect(r.errors).toEqual([]);
    expect(r.modes).toEqual(["live", "live", "live", "live"]);
    expect(Math.min(...r.frames)).toBeGreaterThan(0);
    for (const c of r.cover) { expect(c).toBeGreaterThan(0.03);
      expect(c).toBeLessThan(0.6); }
    await ctx.close();
  });
  it("shows the poster, and draws no frames, for reduced motion", async () => {
    const { ctx, page } = await open(true, 375);
    const r = await page.evaluate(() => {
      const l = (window as never as { __liquid: { handles: Record<string,
        { plan: { mode: string }; frames(): number;
          canvas: HTMLCanvasElement }> } }).__liquid;
      return Object.values(l.handles).map((h) => [h.plan.mode, h.frames(),
        h.canvas.width > 0]);
    });
    expect(r).toEqual(Array(4).fill(["still", 0, true]));
    await ctx.close();
  });
});
