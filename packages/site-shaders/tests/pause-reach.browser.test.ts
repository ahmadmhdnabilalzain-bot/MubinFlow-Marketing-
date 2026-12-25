// On a phone the pause button of every demo page can be reached: no
// words or layer of the page lie over it (W-WAVE1, motion).
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Browser } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const DEMO = join(__dirname, "../demo");
let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch({
    executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox",
      "--use-gl=swiftshader", "--enable-unsafe-swiftshader"] });
});
afterAll(async () => { await browser?.close(); });

const pages = readdirSync(DEMO).filter((f) => f.endsWith(".measure.html"));

describe("the demo pages on a phone", () => {
  it.each(pages)("%s: the pause button is on top", { timeout: 60000 },
    async (file) => {
      const p = await browser.newPage({ viewport: { width: 390,
        height: 844 }, hasTouch: true });
      await p.addInitScript(() => Object.defineProperty(navigator,
        "hardwareConcurrency", { get: () => 8 }));
      await p.goto(`file://${join(DEMO, file)}`);
      // a page that fell back to its still has no button: say why
      const fx = p.locator("[data-fx]").first();
      await fx.waitFor({ state: "attached" });
      expect(await fx.getAttribute("data-why")).toBeNull();
      const button = p.locator("button[data-mf-stop]").first();
      await button.waitFor();
      await button.scrollIntoViewIfNeeded();
      const covered = await button.evaluate((b) => {
        const r = b.getBoundingClientRect();
        const hit = document.elementFromPoint(r.x + r.width / 2,
          r.y + r.height / 2);
        return b.contains(hit) ? "" : `${hit?.tagName}.${hit?.className}`;
      });
      expect(covered).toBe("");
      await p.close();
    });
});
