// A background that drifts with no end has a pause button that works
// from the keyboard, in the page's language (W-WAVE1, motion).
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { marketingExportEffect } from "../src/export";

const BRAND = ["#101820", "#ff2d2d", "#2dff5a"];
const EXE = "/opt/pw-browsers/chromium";
const BOX = '<div id="box" style="position:relative;width:400px;'
  + 'height:300px"></div>';
let browser: Browser;
const dir = mkdtempSync(join(tmpdir(), "mf-pause-"));

const bundle = async (contents: string): Promise<string> => (await build({
  stdin: { contents, resolveDir: join(__dirname, ".."), loader: "ts" },
  bundle: true, write: false, format: "iife" })).outputFiles[0]!.text;

async function open(lang: string, body: string): Promise<Page> {
  const file = join(dir, `${lang}-${body.length}.html`);
  writeFileSync(file, `<!doctype html><html lang="${lang}"><meta `
    + `charset="utf-8"><body style="margin:0">${body}</body></html>`);
  const page = await browser.newPage();
  await page.goto(`file://${file}`);
  return page;
}

async function pages(lang: string): Promise<[string, Page][]> {
  const mount = await bundle('import { mount } from "./src/runtime";'
    + 'mount(document.getElementById("box")!, { preset: "orb", colours: '
    // no frame budget here, as in the export below: on a loaded machine
    // it swaps to the still picture and takes the button away
    + `${JSON.stringify(BRAND)}, budget: { maxSlow: 31 } }, `
    + "{ webgl: true, reducedMotion: false });");
  const bg = await bundle('import { mountShaderBg } from '
    + '"../site-runtime/src/shader-bg";mountShaderBg(document'
    + '.getElementById("box")!, { webgl: true, reducedMotion: false, '
    + 'saveData: false, width: 400, dpr: 1 } as never, '
    + '["#101820", "#2d6bff"]);');
  const snippet = marketingExportEffect("mesh", BRAND,
    { force: true, budget: false }).html;
  return [
    ["mount", await open(lang, `${BOX}<script>${mount}</script>`)],
    ["gradient", await open(lang, `${BOX}<script>${bg}</script>`)],
    ["html export", await open(lang,
      `<div style="width:400px;height:300px">${snippet}</div>`)],
  ];
}

/** The pixels under the middle of the box, as a picture. */
const picture = (p: Page) => p.screenshot({ clip:
  { x: 100, y: 80, width: 200, height: 120 } })
  .then((b) => b.toString("base64"));

beforeAll(async () => {
  expect(existsSync(EXE)).toBe(true);
  browser = await chromium.launch({ executablePath: EXE,
    args: ["--no-sandbox", "--use-gl=swiftshader",
      "--enable-unsafe-swiftshader"] });
});
afterAll(async () => { await browser?.close(); });

describe.each([["en", "Pause", "Play"], ["ar", "إيقاف مؤقت", "تشغيل"]])(
  "a moving background in %s", (lang, pause, play) => {
    it("stops and starts from the keyboard", { timeout: 60000 },
      async () => {
        for (const [name, page] of await pages(lang)) {
          const b = page.locator("button[data-mf-stop]");
          await b.waitFor();
          expect(await b.getAttribute("aria-label"), name).toBe(pause);
          expect((await b.textContent())!.trim(), name).toBe("");
          const box = await b.boundingBox();
          expect(box!.height, name).toBeGreaterThanOrEqual(44);
          await page.keyboard.press("Tab");
          await page.keyboard.press("Enter");
          expect(await b.getAttribute("aria-label"), name).toBe(play);
          await page.waitForTimeout(200);
          const still = await picture(page);
          await page.waitForTimeout(900);
          expect(await picture(page), `${name} held`).toBe(still);
          await page.keyboard.press("Space");
          await page.waitForTimeout(900);
          expect(await picture(page), `${name} moves`).not.toBe(still);
          await page.close();
        }
      });
  });
