// A hero paused by the visitor stays paused when its graphics context
// is lost and the film takes over (W-WAVE1, motion).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { launch, serve, type Site } from "./serve";

let site: Site, browser: Browser;
beforeAll(async () => { site = await serve(); browser = await launch(); });
afterAll(async () => { await browser.close(); site.close(); });

describe("the hero's pause", () => {
  it("holds over the film it steps down to", { timeout: 60000 },
    async () => {
      const p = await browser.newPage();
      await p.goto(`${site.url}/index.en.html`);
      await p.waitForSelector("#h3d button[data-mf-stop]");
      await p.locator("#h3d button[data-mf-stop]").press("Enter");
      await p.evaluate(() => document.querySelector("canvas.hero-canvas")!
        .dispatchEvent(new Event("webglcontextlost", { cancelable: true })));
      await p.waitForSelector("video.hero-video", { state: "attached" });
      await p.waitForTimeout(1200);
      expect(await p.evaluate(() => {
        const v = document.querySelector<HTMLVideoElement>(
          "video.hero-video")!;
        return [v.paused, v.currentTime];
      })).toEqual([true, 0]);
      await p.close();
    });
});
