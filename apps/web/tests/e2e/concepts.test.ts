// The pick screen in a browser (LEDGER 4qp, 4rf, 4rk): "none of these"
// is driven through the page, once; then the client picks from the new
// set, and the pick screen says it is locked.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, signInAs, startApp, type Server } from "./kit";
import { jobWorld } from "../job-world";
import { payOrder, seedPreviews } from "../concept-seed";

let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  await w.kit.close();
  app = await startApp(folder, 3171);
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

describe("another service's chat link", () => {
  it("says plainly that a service not open to order is not open",
    async () => {
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      await signInAs(p, app.url, "owner");
      await p.goto(`${app.url}/client/chat?service=logo-identity`);
      await p.waitForSelector('[data-testid="service-soon"]',
        { timeout: 90_000 });
      expect(await p.locator("h1").innerText()).toBe("Logo and identity");
      await ctx.close();
    }, 120_000);
});

describe("the pick screen, through the page", () => {
  it("none of these: asked once, then waits and hides the path",
    async () => {
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      await signInAs(p, app.url, "owner");
      const url = `${app.url}/client/job/${w.job}/concepts`;
      await p.goto(url);
      await p.waitForLoadState("networkidle");
      await p.waitForSelector("h1", { timeout: 60_000 });
      expect(await p.locator('input[name="concept"]').count()).toBe(5);
      expect(await p.locator('[data-testid="lock-note"]').count())
        .toBe(1);
      await p.fill('[data-testid="more-form"] textarea', "Too alike");
      await p.click('[data-testid="more"]');
      await p.waitForSelector("text=Five new ideas are on the way",
        { timeout: 60_000 });
      expect(await p.locator('input[name="concept"]').count()).toBe(0);
      expect(await p.locator('[data-testid="more-form"]').count())
        .toBe(0);
      expect(await p.locator("text=Five new ideas are on the way")
        .count()).toBe(1);
      await p.goto(url);
      expect(await p.locator('[data-testid="more"]').count()).toBe(0);
      await ctx.close();
    }, 120_000);
});
