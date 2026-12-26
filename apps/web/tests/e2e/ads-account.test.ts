// The TikTok advertising page on the scripted host, in a phone-sized
// browser: from the connect list, the number, the sign-in that stands
// in for TikTok, linked, ended; in Arabic too. Nothing leaves the
// machine.
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, mainText, makeRun, signInAs, startApp, type Server }
  from "./kit";

const PORT = 3151;
const SHOTS = process.env.SHOTS;
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const folder = makeRun();
  const paid = spawnSync("npx", ["tsx", "scripts/add-paid-order.ts", folder],
    { cwd: path.resolve(import.meta.dirname, "../.."), encoding: "utf8" });
  if (paid.status !== 0) throw new Error(paid.stderr || paid.stdout);
  app = await startApp(folder, PORT, { MARKETING_AUTH: "scripted",
    MARKETING_CONNECT: "scripted",
    APP_ORIGIN: `http://localhost:${PORT}` });
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

describe("tiktok advertising from the connect list", () => {
  it("links for reading and ends, then reads in Arabic", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390,
      height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1 });
    const p = await ctx.newPage();
    const shot = async (n: string) => { if (SHOTS) await p.screenshot(
      { path: path.join(SHOTS, `${n}.png`), fullPage: true }); };
    await signInAs(p, app.url, "owner");
    await p.goto(`${app.url}/client/setup?step=platforms`);
    await p.click("[data-testid=connect-tiktok-ads-account]");
    await p.waitForURL(/tiktok-ads-account/);
    expect(await mainText(p)).toContain("This link only reads");
    await p.fill("#advertiser", "abc");
    await p.click("form:has(#advertiser) button");
    await p.waitForURL(/advertiser=abc/);
    expect(await mainText(p)).toContain("digits with no spaces");
    expect(await p.locator("[data-testid=agree]").count()).toBe(0);
    await p.fill("#advertiser", "7001");
    await p.click("form:has(#advertiser) button");
    await p.waitForURL(/advertiser=7001/);
    await shot("ads-account-ready");
    await p.click("[data-testid=agree]");
    await p.waitForURL(/r=ok/);
    await p.locator("[data-testid=linked]").waitFor();
    await shot("ads-account-linked");
    await p.click("[data-testid=linked] button");
    await p.waitForURL(/step=platforms/);
    await p.goto(`${app.url}/client/connect/tiktok-ads-account/return`
      + "?state=nope&auth_code=x");
    await p.waitForURL(/e=invalid-input/);
    expect(await mainText(p)).toContain("did not finish");
    await p.click("form button[lang=ar]");
    await p.waitForSelector("html[dir=rtl]");
    expect(await mainText(p)).toContain("هذا الربط للقراءة فقط");
    expect(await p.evaluate(() => document.documentElement.scrollWidth
      <= window.innerWidth)).toBe(true);
    await shot("ads-account-arabic");
    await ctx.close();
  }, 200_000);
});
