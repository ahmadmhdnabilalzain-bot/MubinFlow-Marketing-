import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, startApp, type Server } from "./kit";

let app: Server;
let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => {
  const folder = mkdtempSync(path.join(tmpdir(), "web-rtl-"));
  app = await startApp(folder, 3140, { MARKETING_SIGNUP: "scripted" });
  browser = await chromium.launch();
}, 240_000);
afterAll(async () => { await browser?.close(); app?.stop(); });

const SIZES = [[1280, 800], [390, 844]] as const;
const PAGES = ["/sign-in", "/sign-up"];

describe("?lang=ar switches the app to Arabic, right to left", () => {
  for (const [width, height] of SIZES) {
    for (const route of PAGES) {
      it(`${route} at ${width}px`, async () => {
        const ctx = await browser.newContext({ viewport: { width,
          height } });
        const p = await ctx.newPage();
        await p.goto(`${app.url}${route}?lang=ar`);
        const html = p.locator("html");
        expect(await html.getAttribute("dir")).toBe("rtl");
        expect(await html.getAttribute("lang")).toBe("ar");
        const text = await p.locator("body").innerText();
        expect(/[؀-ۿ]{3,}/.test(text)).toBe(true);
        const wide = await p.evaluate(() =>
          document.documentElement.scrollWidth
          > document.documentElement.clientWidth);
        expect(wide).toBe(false);
        // The choice stays on the next page without the parameter.
        await p.goto(`${app.url}${route}`);
        expect(await html.getAttribute("dir")).toBe("rtl");
        // And back: ?lang=en returns to left to right.
        await p.goto(`${app.url}${route}?lang=en`);
        expect(await html.getAttribute("dir")).toBe("ltr");
        await ctx.close();
      }, 120_000);
    }
  }
  it("a switch on the sign-up page changes the language", async () => {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    await p.goto(`${app.url}/sign-up`);
    await p.click("form button[lang=ar]");
    await p.waitForSelector("html[dir=rtl]");
    await ctx.close();
  }, 120_000);
});
