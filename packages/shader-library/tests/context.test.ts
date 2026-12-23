// The WebGL context's life (follow-ups 3B, items 2 and 3): the helpers
// that draw one frame give their context back when done and on error;
// a mount that loses its context shows the fallback and stops; dispose
// frees what the mount made. Real Chromium, software WebGL2.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import looksJson from "../src/looks/looks.json";
import { marketingLookDefaults, marketingLookSchema }
  from "../src/looks/schema";
import { marketingTechniqueById } from "../src/looks/techniques";
import { marketingLookExport } from "../src/looks/export";
import type { MarketingLookRow } from "../src/looks/types";
import { bundle, chromiumFound, openPage } from "../live/bundle";

const has = chromiumFound();
let browser: Browser, page: Page;
beforeAll(async () => {
  if (!has) return;
  ({ browser, page } = await openPage(await bundle()));
  // Every WebGL2 context the page makes is kept, to ask about later.
  await page.evaluate(() => {
    const seen: WebGL2RenderingContext[] = [];
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement, ...a: unknown[]) {
      const g = (orig as (...x: unknown[]) => unknown).apply(this, a);
      if (g && a[0] === "webgl2") seen.push(g as WebGL2RenderingContext);
      return g;
    } as never;
    (globalThis as never as { SEEN: unknown }).SEEN = seen;
  });
}, 60_000);
afterAll(async () => { await browser?.close(); });

const live = <T,>(fn: string, ...a: unknown[]) =>
  page.evaluate(([f, args]) => (globalThis as unknown as {
    LIVE: Record<string, (...x: unknown[]) => unknown> })
    .LIVE[f as string]!(...(args as unknown[])), [fn, a] as const) as
    Promise<T>;
const open = () => page.evaluate(() => (globalThis as never as {
  SEEN: WebGL2RenderingContext[] }).SEEN.filter(
  (g) => !g.isContextLost()).length);
const mark = () => page.evaluate(() => (globalThis as never as {
  SEEN: unknown[] }).SEEN.length);

describe.skipIf(!has)("frame helpers give their context back", () => {
  it("pixels() and frame() leave no context open, many times over",
    async () => {
      const from = await mark();
      for (let i = 0; i < 6; i++) {
        await live("pixels", "caustic-lagoon", i, {}, 32, 18);
        await live("frame", "caustic-lagoon", i, 32, 18, "image/png");
      }
      const made = (await mark()) - from;
      expect(made).toBe(12);
      expect(await open()).toBe(0);
    }, 60_000);
  it("an error inside the work still gives the context back",
    async () => {
      const from = await mark();
      await expect(live("pixels", "no-such-shader", 0, {}, 32, 18))
        .rejects.toThrow();
      await expect(live("frame", "no-such-shader", 0, 32, 18, "image/png"))
        .rejects.toThrow();
      expect((await mark()) - from).toBe(2);
      expect(await open()).toBe(0);
    }, 60_000);
});

describe.skipIf(!has)("a mount that loses its context", () => {
  it("shows the gradient, says why, and stops drawing", async () => {
    const r = await live<{ before: number; mode: string;
      reason: string | null; background: string; after: number;
      later: number }>("lose", "caustic-lagoon");
    expect(r.before).toBeGreaterThan(0);
    expect(r.mode).toBe("gradient");
    expect(r.reason).toBe("context-lost");
    expect(r.background).toContain("gradient");
    expect(r.later).toBe(r.after);
  }, 30_000);
});

describe.skipIf(!has)("a mount scrolled off screen", () => {
  it("draws nothing until it is seen again", async () => {
    const r = await live<{ gone: number; later: number; back: number }>(
      "offscreen", "caustic-lagoon");
    expect(r.later).toBe(r.gone);
    expect(r.back).toBeGreaterThan(r.later);
  }, 30_000);
});

describe.skipIf(!has)("dispose() frees the GL objects", () => {
  it("every program, shader and buffer the mount made is gone",
    async () => {
      const r = await live<{ made: number; during: number;
        after: number }>("dispose", "caustic-lagoon");
      expect(r.made).toBeGreaterThanOrEqual(4);
      expect(r.during).toBeGreaterThan(0);
      expect(r.after, JSON.stringify(r)).toBe(0);
    }, 30_000);
});

describe.skipIf(!has)("an exported look that loses its context", () => {
  const l = (looksJson as MarketingLookRow[])[0]!;
  const v = marketingLookDefaults(marketingLookSchema(l,
    marketingTechniqueById(l.tech)));
  it("takes its canvas away so the box's own gradient shows",
    async () => {
      const p = await browser.newPage({ viewport:
        { width: 200, height: 300 } });
      await p.setContent("<body style=\"margin:0\">"
        + marketingLookExport(l, v, "html").code + "</body>");
      await p.waitForTimeout(500);
      expect(await p.evaluate(() =>
        document.querySelectorAll("canvas").length)).toBe(1);
      await p.evaluate(() => document.querySelector("canvas")!
        .getContext("webgl2")!.getExtension("WEBGL_lose_context")!
        .loseContext());
      await p.waitForTimeout(300);
      const after = await p.evaluate(() => ({
        canvases: document.querySelectorAll("canvas").length,
        bg: getComputedStyle(document.querySelector("body > div")!)
          .backgroundImage }));
      await p.close();
      expect(after.canvases).toBe(0);
      expect(after.bg).toContain("gradient");
    }, 30_000);
});
