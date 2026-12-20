// The mount in real Chromium: it assembles, scatters from a real
// pointer, returns, and under reduced motion shows the formed shape
// still, with no frame loop.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { bundle, chromiumFound, launch, openPage } from "../live/bundle";

const has = chromiumFound();
let browser: Browser, page: Page, still: Page;

type Stats = { displacement: number; still: boolean; running: boolean };
const stats = (p: Page) => p.evaluate(() => (globalThis as unknown as {
  H: { stats: () => unknown } }).H.stats()) as Promise<Stats>;

beforeAll(async () => {
  if (!has) return;
  const js = await bundle();
  browser = await launch();
  page = await openPage(browser, js, false);
  still = await openPage(browser, js, true);
}, 60_000);
afterAll(async () => { await browser?.close(); });

describe.skipIf(!has)("the mount, in a browser", () => {
  it("assembles by itself, then rests", async () => {
    expect((await stats(page)).displacement).toBeGreaterThan(20);
    await page.waitForTimeout(3500);
    const s = await stats(page);
    expect(s.displacement).toBeLessThan(1);
    expect(s.running).toBe(false);
  }, 20_000);

  it("scatters from a real pointer and returns when it leaves", async () => {
    await page.mouse.move(320, 180);
    await page.mouse.move(330, 185);
    await page.waitForTimeout(500);
    expect((await stats(page)).displacement).toBeGreaterThan(8);
    await page.mouse.move(5, 5);
    await page.waitForTimeout(4000);
    expect((await stats(page)).displacement).toBeLessThan(1);
  }, 20_000);

  it("shows the formed shape, still, under reduced motion", async () => {
    const s = await stats(still);
    expect(s.still).toBe(true);
    expect(s.running).toBe(false);
    expect(s.displacement).toBe(0);
    await still.mouse.move(320, 180);
    await still.waitForTimeout(300);
    expect((await stats(still)).displacement).toBe(0);
  }, 20_000);
});
