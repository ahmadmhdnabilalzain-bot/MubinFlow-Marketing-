// The client tells us what people may be commenting about, on their ads
// plan: the form, what they see once it is filed, and both languages, on
// a phone and a computer. Recorded stand-ins: nothing leaves the machine.
import { mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, mainText, makeRun, signInAs, startApp, type Server }
  from "./kit";

const PORT = 3163;
const SHOTS = process.env.SHOTS;
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const kept = mkdtempSync(path.join(tmpdir(), "web-ads-cause-"));
  app = await startApp(makeRun(), PORT, { MARKETING_AUTH: "scripted",
    MARKETING_ADS_FIXTURE: path.join(import.meta.dirname,
      "ads-fixture.ts"),
    MARKETING_ADS_FIXTURE_FILE: path.join(kept, "ads.json"),
    MARKETING_ADS_FIXTURE_ALARM: "1",
    APP_ORIGIN: `http://localhost:${PORT}` });
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

describe("the cause the client files", () => {
  it("lifts a pause from the screen", async () => {
    const ctx = await browser.newContext({ viewport: { width: 390,
      height: 844 }, deviceScaleFactor: SHOTS ? 2 : 1 });
    const p = await ctx.newPage();
    await signInAs(p, app.url, "owner");
    await p.goto(`${app.url}/ads-preview/o1/o1-plan1`);
    const card = p.locator("[data-testid=paused]");
    await card.waitFor();
    expect(await card.innerText()).toContain("Facebook and Instagram");
    if (SHOTS) await p.screenshot({ path: path.join(SHOTS,
      "phone-paused.png"), fullPage: true });
    await card.locator("button").click();
    await p.locator("[data-testid=lift-saved]").waitFor();
    expect(await card.count()).toBe(0);
    await ctx.close();
  }, 180_000);
  for (const [name, width, height] of [["phone", 390, 844],
    ["computer", 1280, 900]] as const) {
    it(`is filed and shown on a ${name}, then in Arabic`, async () => {
      const ctx = await browser.newContext({ viewport: { width, height },
        deviceScaleFactor: SHOTS ? 2 : 1 });
      const p = await ctx.newPage();
      const shot = async (n: string) => { if (SHOTS) await p.screenshot(
        { path: path.join(SHOTS, `${name}-${n}.png`), fullPage: true }); };
      const fits = () => p.evaluate(() => document.documentElement
        .scrollWidth <= window.innerWidth);
      await signInAs(p, app.url, "owner");
      await p.goto(`${app.url}/ads-preview/o1/o1-plan1`);
      const form = p.locator("[data-testid=cause]");
      await form.waitFor();
      await shot("cause-empty");
      await form.locator("textarea").fill(`Late delivery (${name})`);
      await form.locator("button[type=submit]").click();
      await p.locator("[data-testid=cause-saved]").waitFor();
      expect(await mainText(p)).toContain(`Late delivery (${name})`);
      expect(await fits()).toBe(true);
      await shot("cause-saved");
      await p.click("form button[lang=ar]");
      await p.waitForSelector("html[dir=rtl]");
      expect(await mainText(p)).toContain(`Late delivery (${name})`);
      expect(await fits()).toBe(true);
      await shot("cause-arabic");
      await ctx.close();
    }, 180_000);
  }
});
