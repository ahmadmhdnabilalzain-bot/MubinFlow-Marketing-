// The ads preview with a search ad's words, on a phone and a desktop:
// the words and the whole-UAE line are shown, the client changes them,
// and the new words come back to be approved.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, mainText, makeRun, signInAs, startApp, type Server }
  from "./kit";

const PORT = 3159;
const SHOTS = process.env.SHOTS;
let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;

beforeAll(async () => {
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const run = makeRun();
  app = await startApp(run, PORT, { MARKETING_AUTH: "scripted",
    APP_ORIGIN: `http://localhost:${PORT}`,
    MARKETING_ADS_FIXTURE: path.join(import.meta.dirname, "ads-fixture.ts"),
    MARKETING_ADS_FIXTURE_FILE: path.join(import.meta.dirname,
      `../../.next/ads-words-${process.pid}.json`),
    MARKETING_ADS_FIXTURE_SEARCH: "yes" });
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

describe.each([["phone", { width: 390, height: 844 }],
  ["desktop", { width: 1280, height: 900 }]] as const)("on a %s",
  (size, viewport) => {
    it("shows the words and takes the client's change", async () => {
      const ctx = await browser.newContext({ viewport,
        deviceScaleFactor: SHOTS ? 2 : 1 });
      const p = await ctx.newPage();
      const shot = async (n: string) => {
        expect(await p.evaluate(() => document.documentElement.scrollWidth
          <= window.innerWidth)).toBe(true);
        if (SHOTS) await p.screenshot({ path: path.join(SHOTS,
          `${size}-${n}.png`), fullPage: true });
      };
      await signInAs(p, app.url, "owner");
      await p.goto(`${app.url}/ads-preview/o1/o1-plan1`);
      expect(await mainText(p)).toContain("fresh bread dubai");
      await p.locator("[data-testid=whole-uae]").waitFor();
      await p.click("[data-testid=edit-cr-meta]");
      await p.fill("[data-testid=ad-cr-meta] textarea[name=en]",
        `Warm bread, ${size}`);
      await shot("preview-edit");
      await p.click("[data-testid=ad-cr-meta] details button");
      await p.waitForURL(/r=edited/);
      expect(await mainText(p)).toContain(`Warm bread, ${size}`);
      expect(await mainText(p)).toContain("Saved. Please approve them.");
      await p.click("form button[lang=ar]");
      await p.waitForSelector("html[dir=rtl]");
      await shot("preview-ar");
      await ctx.close();
    }, 200_000);
  });
