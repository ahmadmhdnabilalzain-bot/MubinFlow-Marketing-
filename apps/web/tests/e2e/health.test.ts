// The scripted day: one vendor refusing, one client past its budget,
// a person-facing unit past its bound. Pictures are written to the
// folder named by HEALTH_SHOTS (nothing is kept in the repository).
import { mkdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, makeRun, signInAs, startApp, type Server } from "./kit";

const SHOTS = process.env.HEALTH_SHOTS;
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  const folder = makeRun();
  app = await startApp(folder, 3141, { MARKETING_HEALTH: "scripted-day" });
  browser = await chromium.launch();
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

async function as(person: string, width = 1100) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 },
    deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await signInAs(p, app.url, person);
  return { p, ctx };
}
const main = (p: import("playwright").Page) => p.locator("main").innerText();
const shot = async (p: import("playwright").Page, name: string) => {
  if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${name}.png`),
    fullPage: true });
};

describe("the operator's health screen", () => {
  it("is the operator's alone", async () => {
    const c = await as("owner");
    await c.p.goto(`${app.url}/operator/health`);
    expect(c.p.url()).not.toContain("/operator/health");
    await c.ctx.close();
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await p.goto(`${app.url}/operator/health`);
    expect(p.url()).toContain("/sign-in");
    await ctx.close();
  }, 120_000);

  it("shows the vendor that refuses and the budget that is passed",
    async () => {
      const { p, ctx } = await as("operator");
      await p.goto(`${app.url}/operator/health`);
      const text = await main(p);
      expect(text).toContain("Refusing until");
      expect(text).toContain("model-provider");
      expect(text).toContain("Past the budget");
      expect(text).toContain("Past its bound");
      expect(text).toContain("vendor-refused");
      expect(text).toContain("demo-garage");
      expect(await p.locator("[role=meter]").count()).toBeGreaterThan(5);
      await shot(p, "health-desktop");
      await ctx.close();
    }, 120_000);

  it("raises one alert for each cause, however often it is opened",
    async () => {
      const { p, ctx } = await as("operator");
      await p.goto(`${app.url}/operator/health`);
      const first = await p.locator("ul[aria-label=Alerts] > li").count();
      await p.goto(`${app.url}/operator/health`);
      await p.reload();
      const again = await p.locator("ul[aria-label=Alerts] > li").count();
      expect(first).toBeGreaterThan(5);
      expect(again).toBe(first);
      expect(await main(p)).toContain("scripted: sent");
      await ctx.close();
    }, 120_000);

  it("fits a phone without a sideways page", async () => {
    const { p, ctx } = await as("operator", 390);
    await p.goto(`${app.url}/operator/health`);
    const w = await p.evaluate(() => [document.documentElement.scrollWidth,
      window.innerWidth]);
    expect(w[0]).toBeLessThanOrEqual(w[1]!);
    await shot(p, "health-phone");
    await ctx.close();
  }, 120_000);

  it("has a page for one client, and not for another's rows",
    async () => {
      const { p, ctx } = await as("operator");
      await p.goto(`${app.url}/operator/health`);
      await p.click("a:has-text('demo-garage')");
      await p.waitForURL("**/operator/health/demo-garage");
      const text = await main(p);
      expect(text).toContain("unit-010");
      expect(text).toContain("Past the budget");
      expect(text).not.toContain("unit-0150");
      await shot(p, "health-client");
      await ctx.close();
    }, 120_000);

  it("reads in Arabic, right to left", async () => {
    const { p, ctx } = await as("operator");
    await ctx.addCookies([{ name: "mf_locale", value: "ar",
      url: app.url }]);
    await p.goto(`${app.url}/operator/health`);
    expect(await p.locator("html").getAttribute("dir")).toBe("rtl");
    expect(await main(p)).toContain("الطابور");
    await shot(p, "health-arabic");
    await ctx.close();
  }, 120_000);
});
