// A website concept pick is final the moment it is made (LEDGER 4yc):
// the page says so and offers no change.
import { afterAll, beforeAll, expect, it } from "vitest";
import { chromium, signInAs, startApp, type Server } from "./kit";
import { jobWorld } from "../job-world";
import { payOrder, seedConceptDoc, seedPreviews } from "../concept-seed";

let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
let w: Awaited<ReturnType<typeof jobWorld>>;
beforeAll(async () => {
  w = await jobWorld();
  await seedPreviews(w.kit, w.job);
  await seedConceptDoc(w.kit, w.job);
  await payOrder(w.kit, w.orderId);
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  await w.kit.close();
  app = await startApp(folder, 3173);
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

it("shows the pick as locked, with no way to change it", async () => {
  const ctx = await browser.newContext();
  const p = await ctx.newPage();
  await signInAs(p, app.url, "owner");
  await p.goto(`${app.url}/client/job/${w.job}/concepts`);
  await p.waitForLoadState("networkidle");
  await p.locator('input[name="concept"]').first().check({ force: true });
  await p.click('[data-testid="pick"]');
  await p.waitForSelector('[data-testid="concepts-picked"]',
    { timeout: 60_000 });
  expect(await p.locator('[data-testid="locked"]').count()).toBe(1);
  expect(await p.locator('[data-testid="change-form"]').count()).toBe(0);
  expect(await p.locator('input[name="concept"]').count()).toBe(0);
  await ctx.close();
}, 150_000);
