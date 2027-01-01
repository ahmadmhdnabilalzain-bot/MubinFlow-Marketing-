// Google Ads and Threads on the scripted host, on a phone and a desktop:
// connect, choose the account and write the ad, in English and Arabic.
// A host with no sign-in says the platforms are coming. Nothing leaves
// the machine.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  addPaidOrders, chromium, mainText, makeRun, signInAs, startApp,
  type Server, loaded
} from "./kit";

const PORT = 3157;
const SHOTS = process.env.SHOTS;
let app: Server;
let off: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const env = (port: number) => ({ MARKETING_AUTH: "scripted",
    APP_ORIGIN: `http://localhost:${port}` });
  app = await startApp(addPaidOrders(makeRun()), PORT, { ...env(PORT),
    MARKETING_CONNECT: "scripted" });
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); off?.stop(); });

const SIZES = { phone: { width: 390, height: 844 },
  desktop: { width: 1280, height: 900 } };

describe.each(Object.entries(SIZES))("on a %s", (size, viewport) => {
  it("connects and chooses the account", async () => {
    const ctx = await browser.newContext({ viewport,
      deviceScaleFactor: SHOTS ? 2 : 1 });
    const p = await ctx.newPage();
    const fits = async () => expect(await p.evaluate(() => document
      .documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const shot = async (n: string) => { await fits(); if (SHOTS) {
      await p.screenshot({ path: path.join(SHOTS, `${size}-${n}.png`),
        fullPage: true }); } };
    await signInAs(p, app.url, "owner");
    for (const id of ["threads", "google-ads"]) {
      await p.goto(`${app.url}/client/connect/${id}`);
      await shot(`${id}-connect`);
      await loaded(p);
      if (await p.locator("[data-testid=agree]").count()) {
        await p.click("[data-testid=agree]");
        await p.waitForURL(/r=ok|google-ads-account/);
      }
    }
    await p.goto(`${app.url}/client/connect/google-ads-account`);
    await p.check("input[value='2345678901']");
    await p.click("form:has([name=customer]) button[type=submit]");
    await p.waitForURL(/r=ok/);
    await shot("google-account-saved");
    await p.goto(`${app.url}/client/setup?step=platforms`);
    await shot("setup");
    await p.goto(`${app.url}/client/connect/threads`);
    await p.click("form button[lang=ar]");
    await p.waitForSelector("html[dir=rtl]");
    await shot("threads-linked-ar");
    await p.goto(`${app.url}/client/connect/google-ads-account`);
    expect(await mainText(p)).toContain("Your Google Ads account");
    await shot("google-account-ar");
    await ctx.close();
  }, 200_000);
});

// one development server at a time: the second starts after the first
describe("a host with no platform sign-in", () => {
  beforeAll(async () => {
    app.stop();
    off = await startApp(addPaidOrders(makeRun()), PORT + 1, {
      MARKETING_AUTH: "scripted",
      APP_ORIGIN: `http://localhost:${PORT + 1}` });
  }, 240_000);

  describe.each(Object.entries(SIZES))("on a %s", (size, viewport) => {
    it("marks what is not ready as coming", async () => {
      const ctx = await browser.newContext({ viewport,
        deviceScaleFactor: SHOTS ? 2 : 1 });
      const p = await ctx.newPage();
      const shot = async (n: string) => { if (SHOTS) await p.screenshot(
        { path: path.join(SHOTS, `${size}-${n}.png`), fullPage: true }); };
      await signInAs(p, off.url, "owner");
      await p.goto(`${off.url}/client/setup?step=platforms`);
      expect(await mainText(p)).toContain("Coming soon");
      await shot("setup-soon");
      await p.goto(`${off.url}/start/ads`);
      await p.locator("[data-testid=soon-google]").waitFor();
      await shot("ads-form-soon");
      await ctx.close();
    }, 200_000);
  });
});

// the same client with nothing paid: no sign-in to click, and why (5dq)
describe("a client who has not paid", () => {
  beforeAll(async () => {
    off.stop();
    off = await startApp(makeRun(), PORT + 2, { MARKETING_AUTH: "scripted",
      MARKETING_CONNECT: "scripted",
      APP_ORIGIN: `http://localhost:${PORT + 2}` });
  }, 240_000);

  it("reads why, and the sign-in address opens nothing", async () => {
    const ctx = await browser.newContext({ viewport: SIZES.phone,
      deviceScaleFactor: SHOTS ? 2 : 1 });
    const p = await ctx.newPage();
    await signInAs(p, off.url, "owner");
    await p.goto(`${off.url}/client/setup?step=platforms`);
    expect(await mainText(p)).toContain("once a paid order of yours");
    expect(await p.locator("a[href*='/client/connect/']").count()).toBe(0);
    await p.goto(`${off.url}/client/connect/google-ads/go`);
    await p.locator("[data-testid=after-payment]").waitFor();
    expect(await p.locator("[data-testid=agree]").count()).toBe(0);
    if (SHOTS) await p.screenshot({ fullPage: true,
      path: path.join(SHOTS, "phone-unpaid.png") });
    await ctx.close();
  }, 200_000);
});
