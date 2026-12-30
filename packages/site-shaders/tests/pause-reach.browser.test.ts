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

/** A phone page of the demo `file`. */
async function phone(file: string) {
  const p = await browser.newPage({ viewport: { width: 390,
    height: 844 }, hasTouch: true });
  await p.addInitScript(() => Object.defineProperty(navigator,
    "hardwareConcurrency", { get: () => 8 }));
  await p.goto(`file://${join(DEMO, file)}`);
  return p;
}

const pages = readdirSync(DEMO).filter((f) => f.endsWith(".measure.html"));

describe("the demo pages on a phone", () => {
  it.each(pages)("%s: the pause button is on top", { timeout: 60000 },
    async (file) => {
      const p = await phone(file);
      // where the button lies is asked here; a machine that loses the
      // graphics context in the run is the next case's matter, not this
      await p.evaluate(() => document.addEventListener("webglcontextlost",
        (e) => e.stopImmediatePropagation(), true));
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

  // a phone does lose it: the still moves nothing, so it has no button
  it("a lost graphics context leaves the still, with no button",
    { timeout: 60000 }, async () => {
      const p = await phone("beams.measure.html");
      await p.locator("button[data-mf-stop]").first().waitFor();
      await p.evaluate(() => {
        const c = document.querySelector("[data-fx] canvas");
        (c as HTMLCanvasElement).getContext("webgl")!
          .getExtension("WEBGL_lose_context")!.loseContext();
      });
      const fx = p.locator("[data-fx]").first();
      await p.waitForFunction(() => document.querySelector("[data-fx]")
        ?.getAttribute("data-fx") === "still");
      expect(await fx.getAttribute("data-why")).toBe("context-lost");
      expect(await fx.locator("canvas").count()).toBe(0);
      expect(await fx.locator("button[data-mf-stop]").count()).toBe(0);
      await p.close();
    });
});
