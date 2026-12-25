// The five services in the app (LEDGER 5di, 4rk): the chat page for
// each, the links between them, a start for the order of that service,
// and a service that is not launched says so plainly.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import { chromium, signInAs, startApp, type Server } from "./kit";
import { CLIENT, jobWorld } from "../job-world";

let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  const w = await jobWorld();
  for (const [i, s] of MARKETING_SIGNUP_SERVICES.entries()) {
    if (s === "website") continue;
    const r = await w.w.flow.choose(CLIENT, "lean",
      { start: `2027-0${i + 2}-01`, days: 30 }, s);
    if (!r.ok) throw new Error(r.message);
  }
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  await w.kit.close();
  app = await startApp(folder, 3181);
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

describe("the chat page for each service", () => {
  it("links the five and starts the chat of the service asked for",
    async () => {
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      await signInAs(p, app.url, "owner");
      await p.goto(`${app.url}/client/chat?service=logo`);
      await p.waitForSelector('[data-testid="service-links"]',
        { timeout: 90_000 });
      expect(await p.locator('[data-testid="service-links"] a').count())
        .toBe(5);
      const start = p.locator('[data-testid="chat-none"]');
      expect(await start.locator('input[name="service"]')
        .getAttribute("value")).toBe("logo-identity");
      await start.locator("button").click();
      await p.waitForURL(/service=logo-identity/, { timeout: 60_000 });
      expect(p.url()).toContain("e=");
      await ctx.close();
    }, 150_000);
  it("opens no chat for a service we do not sell", async () => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await signInAs(p, app.url, "owner");
    await p.goto(`${app.url}/client/chat?service=photography`);
    // the page falls back to the website chat; nothing files the asked one
    await p.waitForSelector('[data-testid="service-links"]',
      { timeout: 90_000 });
    expect(await p.locator('input[value="photography"]').count()).toBe(0);
    expect(await p.locator('a[href*="photography"]').count()).toBe(0);
    await ctx.close();
  }, 120_000);
  it("offers the five at the checkout, the chosen one checked",
    async () => {
      const ctx = await browser.newContext();
      const p = await ctx.newPage();
      await signInAs(p, app.url, "owner");
      await p.goto(`${app.url}/checkout/${CLIENT}?service=seo-geo`);
      await p.waitForSelector('[data-testid="services"]',
        { timeout: 90_000 });
      expect(await p.locator('[data-testid="services"] input').count())
        .toBe(5);
      expect(await p.locator('[data-testid="services"] input:checked')
        .getAttribute("value")).toBe("search-optimisation");
      await ctx.close();
    }, 120_000);
});
