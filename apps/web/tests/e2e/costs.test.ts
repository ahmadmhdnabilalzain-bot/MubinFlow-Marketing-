import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, makeRun, signInAs, startApp, type Server } from "./kit";

let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  app = await startApp(makeRun(), 3151);
  browser = await chromium.launch();
}, 180_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

async function as(person: string) {
  const ctx = await browser.newContext({ viewport: { width: 1100,
    height: 900 } });
  const p = await ctx.newPage();
  await signInAs(p, app.url, person);
  return { p, ctx };
}

describe("the operator's cost screen", () => {
  it("is the operator's alone", async () => {
    const c = await as("owner");
    await c.p.goto(`${app.url}/operator/costs`);
    expect(c.p.url()).not.toContain("/operator/costs");
    await c.ctx.close();
  }, 120_000);

  it("shows the table by part and the client's study cost", async () => {
    const { p, ctx } = await as("operator");
    await p.goto(`${app.url}/operator/costs`);
    const text = await p.locator("main").innerText();
    expect(text).toContain("The cost table");
    expect(await p.locator("[data-kind='image']").count()).toBe(1);
    expect(await p.locator("[data-kind='carousel']").count()).toBe(1);
    expect(await p.locator("[data-part='agents']").count())
      .toBeGreaterThan(2);
    const study = await p.locator("[data-client='demo-bakery'] "
      + "[data-testid='study']").innerText();
    expect(study).toMatch(/Study cost: US\$\d/);
    await ctx.close();
  }, 120_000);
});
