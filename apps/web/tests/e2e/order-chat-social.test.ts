// A client whose paid order is social content opens Messages with no tab
// chosen and lands on the chat that takes a message (LEDGER 4qp).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, signInAs, startApp, type Server } from "./kit";
import { CLIENT, jobWorld, markPaid } from "../job-world";

let browser: Awaited<ReturnType<typeof chromium.launch>>;
let app: Server;

beforeAll(async () => {
  const w = await jobWorld();
  const start = new Date(Date.now() + 90 * 864e5).toISOString()
    .slice(0, 10);
  const got = await w.w.flow.choose(CLIENT, "lean",
    { start, days: 30 }, "organic-social");
  if (!got.ok) throw new Error("no social order");
  await markPaid(w.kit, got.order.id);
  const folder = process.env["MARKETING_RUN_FOLDER"]!;
  await w.kit.close();
  app = await startApp(folder, 3177);
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

describe("a social client opening Messages", () => {
  it("lands on the chat that takes a message", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390,
      height: 844 } });
    const p = await ctx.newPage();
    await signInAs(p, app.url, "owner");
    await p.goto(`${app.url}/client/chat`);
    await p.locator('[data-testid="reply"] textarea')
      .waitFor({ timeout: 90_000 });
    expect(await p.locator('[data-testid="reply"] input[name="service"]')
      .inputValue()).toBe("organic-social");
    const words = "When is my first post?";
    await p.locator('[data-testid="reply"] textarea').fill(words);
    await p.locator('[data-testid="reply"] button[type="submit"]')
      .first().click();
    await p.getByText(words).first().waitFor({ timeout: 60_000 });
    await ctx.close();
  }, 180_000);
});
