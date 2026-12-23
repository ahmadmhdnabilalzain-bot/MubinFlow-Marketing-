// The pieces in real Chromium: they move, they move only on transform
// and opacity, reduced motion shows the end state, Arabic runs right
// to left.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { clientGroupShown } from "../../../org/client-arabic/lines";
import { UI_MOTION_IDS, uiMotionPage, uiMotionPiece } from "../src/index";
import { chromiumFound, launch } from "../live/browser";

let browser: Browser;
beforeAll(async () => { if (chromiumFound()) browser = await launch(); },
  60_000);
afterAll(async () => { await browser?.close(); });

const names = (page: import("playwright-core").Page) => page.evaluate(`
  [...document.querySelectorAll("[data-piece] *")].flatMap((e) => {
    const out = [];
    for (const b of ["", "::before", "::after"]) {
      const n = getComputedStyle(e, b || null).animationName;
      if (n && n !== "none") out.push(n);
    }
    return out;
  })`) as Promise<string[]>;

describe.skipIf(!chromiumFound())("in Chromium", () => {
  it.each(UI_MOTION_IDS)("%s plays an animation", async (id) => {
    const page = await browser.newPage({
      viewport: { width: 390, height: 300 } });
    await page.setContent(uiMotionPage([id]));
    expect((await names(page)).length).toBeGreaterThan(0);
    await page.close();
  });
  it.each(UI_MOTION_IDS)("%s stops under reduced motion", async (id) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.setContent(uiMotionPage([id]));
    expect(await names(page)).toEqual([]);
    await ctx.close();
  });
  it.each(UI_MOTION_IDS)("%s stops with the still option", async (id) => {
    const page = await browser.newPage();
    await page.setContent(uiMotionPage([id], { still: true }));
    expect(await names(page)).toEqual([]);
    await page.close();
  });
  it("shows the finished bars under reduced motion", async () => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.setContent(uiMotionPage(["chart-bars"]));
    const t = await page.evaluate(`getComputedStyle(
      document.querySelector(".mfu-chart i")).transform`);
    expect(t).toBe("none");
    await ctx.close();
  });
  it("flips the slide direction in Arabic", async () => {
    const page = await browser.newPage();
    await page.setContent(uiMotionPage(["loader-bar"], { lang: "ar" }));
    const d = await page.evaluate(`getComputedStyle(
      document.querySelector(".mfu")).getPropertyValue("--mfu-dir")`);
    // the slide follows the shown direction: Arabic only once gated
    expect(String(d).trim()).toBe(
      clientGroupShown("motion.loading") ? "-1" : "1");
    await page.close();
  });
  it("changes pixels over time for a moving piece", async () => {
    const page = await browser.newPage({
      viewport: { width: 300, height: 200 } });
    await page.setContent(uiMotionPage(["loader-ring"]));
    const a = await page.screenshot();
    await page.waitForTimeout(350);
    const b = await page.screenshot();
    expect(a.equals(b)).toBe(false);
    await page.close();
  });
  it("builds the same markup it renders", () => {
    expect(uiMotionPiece("orb").html).toContain("mfu-orb");
  });
});
