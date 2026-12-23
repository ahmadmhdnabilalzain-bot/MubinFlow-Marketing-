// A headline cut up for the weight wave is still read as one text, and
// Arabic is never cut inside a word (W-WAVE1, motion).
import { join } from "node:path";
import { build } from "esbuild";
import { chromium, type Browser } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

let browser: Browser, js: string;
beforeAll(async () => {
  js = (await build({ stdin: { contents: 'import { marketingMountCursor }'
    + ' from "./src/api";marketingMountCursor(document.body, '
    + '"variable-type", { hints: { reducedMotion: false, coarsePointer: '
    + 'false, lowPower: false, deviceMemoryGb: 8, hardwareConcurrency: 8 } '
    + '});', resolveDir: join(__dirname, ".."), loader: "ts" },
  alias: { "@payroll/marketing-site-shaders":
    join(__dirname, "../src/shim.ts") }, platform: "browser",
  bundle: true, write: false, format: "iife" })).outputFiles[0]!.text;
  browser = await chromium.launch({ args: ["--no-sandbox"],
    executablePath: "/opt/pw-browsers/chromium" });
});
afterAll(async () => { await browser?.close(); });

describe.each([["en", "Made by hand"], ["ar", "صنع باليد هنا"]])(
  "the headline in %s", (lang, words) => {
    it.each(["h1", "div"])("in a %s is one text", async (tag) => {
      const p = await browser.newPage();
      await p.setContent(`<html lang="${lang}"><body><${tag} id="t" `
        + `data-cursor-type>${words}</${tag}></body></html>`);
      await p.addScriptTag({ content: js });
      const read = await p.locator("body").ariaSnapshot();
      expect(read).toContain(words);
      const shown = await p.locator("#t [aria-hidden]").allTextContents();
      expect(shown.join("")).toBe(words);
      if (lang === "ar") {
        expect(shown.filter((s) => s.trim())).toEqual(words.split(" "));
      }
      await p.close();
    });
  });
