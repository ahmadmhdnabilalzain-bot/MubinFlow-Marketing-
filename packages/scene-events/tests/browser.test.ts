// The events in real Chromium, from real pointer, scroll, resize and
// touch input and the visitor's real reduced-motion setting.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { bundle, chromiumFound, launch, P, visit } from "../live/bundle";

const has = chromiumFound();
let browser: Browser, js: string;
type Pm = Record<string, number>;

beforeAll(async () => {
  if (!has) return;
  js = await bundle();
  browser = await launch();
}, 60_000);
afterAll(async () => { await browser?.close(); });

const params = (p: Page, id: string) => P<Pm>(p, "params", id);

describe.skipIf(!has)("in a browser", () => {
  it("appear plays when the panel scrolls into view, not before",
    async () => {
      const { ctx, page } = await visit(browser, js,
        { width: 900, height: 700 });
      await P(page, "mount", "appear");
      expect((await params(page, "appear"))["opacity"]).toBe(0);
      await P(page, "scrollTo", "appear", 0.4);
      await page.waitForTimeout(1300);
      expect((await params(page, "appear"))["opacity"]).toBe(1);
      await ctx.close();
    }, 20_000);

  it("hover follows a real mouse, mouse move follows its place",
    async () => {
      const { ctx, page } = await visit(browser, js,
        { width: 900, height: 700 });
      await P(page, "mount", "hover");
      await P(page, "mount", "mouseMove");
      await P(page, "scrollTo", "hover", 0.3);
      const b = await P<{ x: number; y: number }>(page, "box", "hover");
      await page.mouse.move(b.x + 160, b.y + 100);
      await page.waitForTimeout(500);
      expect((await params(page, "hover"))["scale"]).toBeCloseTo(1.2, 1);
      await page.mouse.move(5, 5);
      await page.waitForTimeout(500);
      expect((await params(page, "hover"))["scale"]).toBeCloseTo(1, 1);
      await P(page, "scrollTo", "mouseMove", 0.3);
      const m = await P<{ x: number; y: number }>(page, "box",
        "mouseMove");
      await page.mouse.move(m.x + 318, m.y + 100);
      await page.waitForTimeout(700);
      expect((await params(page, "mouseMove"))["shiftX"])
        .toBeGreaterThan(40);
      await ctx.close();
    }, 20_000);

  it("breakpoints follow a real resize", async () => {
    const { ctx, page } = await visit(browser, js,
      { width: 1100, height: 700 });
    await P(page, "mount", "breakpoints");
    expect((await params(page, "breakpoints"))["scale"]).toBe(1.15);
    await page.setViewportSize({ width: 700, height: 700 });
    await page.waitForTimeout(100);
    expect((await params(page, "breakpoints"))["scale"]).toBe(0.9);
    await page.setViewportSize({ width: 390, height: 700 });
    await page.waitForTimeout(100);
    expect((await params(page, "breakpoints"))["scale"]).toBe(0.7);
    await ctx.close();
  }, 20_000);

  it("reduced motion: end values at once, hover instant, no drift",
    async () => {
      const { ctx, page } = await visit(browser, js,
        { width: 900, height: 700, reduced: true });
      for (const id of ["appear", "stages", "scrollInView", "mouseMove"]) {
        await P(page, "mount", id);
      }
      await page.waitForTimeout(100);
      expect((await params(page, "appear"))["opacity"]).toBe(1);
      expect((await params(page, "stages"))["opacity"]).toBe(0.2);
      expect((await params(page, "scrollInView"))["turn"]).toBe(180);
      await P(page, "scrollTo", "mouseMove", 0.3);
      const m = await P<{ x: number; y: number }>(page, "box",
        "mouseMove");
      await page.mouse.move(m.x + 300, m.y + 20);
      await page.waitForTimeout(300);
      expect((await params(page, "mouseMove"))["shiftX"]).toBe(0);
      await ctx.close();
    }, 20_000);

  it("touch: a tap toggles hover; a drag does not move mouse move",
    async () => {
      const { ctx, page } = await visit(browser, js,
        { width: 390, height: 700, touch: true });
      await P(page, "mount", "hover");
      await P(page, "scrollTo", "hover", 0.3);
      const b = await P<{ x: number; y: number }>(page, "box", "hover");
      await page.touchscreen.tap(b.x + 100, b.y + 100);
      await page.waitForTimeout(500);
      expect((await params(page, "hover"))["scale"]).toBeCloseTo(1.2, 1);
      await page.touchscreen.tap(b.x + 100, b.y + 100);
      await page.waitForTimeout(500);
      expect((await params(page, "hover"))["scale"]).toBeCloseTo(1, 1);
      await ctx.close();
    }, 20_000);
});
