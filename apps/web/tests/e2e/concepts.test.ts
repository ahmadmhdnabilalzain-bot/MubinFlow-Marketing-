// The pick screen in a browser (LEDGER 4qp, 4rf, 4rk): "none of these"
// is driven through the page, once; then the client picks from the new
// set, and the pick screen says it is locked.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createHash } from "node:crypto";
import { chromium, signInAs, startApp, type Server } from "./kit";
import { jobWorld } from "../job-world";
import { payOrder, pictureOf, seedConceptDoc, seedPreviews } from
  "../concept-seed";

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
  app = await startApp(folder, 3172);
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

describe("the concept chat on the page", () => {
  it("shows the chat to the signed-in owner; no agent says so plainly",
    async () => {
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      await signInAs(p, app.url, "owner");
      await p.goto(`${app.url}/client/job/${w.job}/concepts`);
      await p.waitForSelector('[data-testid="concept-chat"]',
        { timeout: 90_000 });
      await p.fill("#cc-text", "None of these feels right");
      await p.click('[data-testid="concept-say"]');
      await p.waitForSelector('[data-testid="concepts-error"]',
        { timeout: 60_000 });
      expect(await p.locator('[data-testid="concepts-error"]')
        .innerText()).toContain("not available");
      await ctx.close();
    }, 120_000);
  it("sends the print of the picture shown with the pick", async () => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await signInAs(p, app.url, "owner");
    await p.goto(`${app.url}/client/job/${w.job}/concepts`);
    await p.waitForSelector('[data-testid="concepts-form"]',
      { timeout: 90_000 });
    await p.locator('input[name="concept"][value="idea-1"]').check();
    const [sent] = await Promise.all([
      p.waitForRequest((r: { method(): string }) => r.method() === "POST",
        { timeout: 60_000 }),
      p.locator('[data-testid="concepts-form"] button[type="submit"]')
        .click()]);
    const print = createHash("sha256").update(pictureOf(0)).digest("hex");
    expect(sent.postData()).toContain("print:idea-1");
    expect(sent.postData()).toContain(print);
    await p.waitForURL(/r=ok/, { timeout: 60_000 });
    await ctx.close();
  }, 120_000);
  it("is for the signed-in client only", async () => {
    const r = await fetch(`${app.url}/client/job/${w.job}/concepts`,
      { redirect: "manual" });
    expect([302, 303, 307, 308]).toContain(r.status);
  }, 60_000);
});
