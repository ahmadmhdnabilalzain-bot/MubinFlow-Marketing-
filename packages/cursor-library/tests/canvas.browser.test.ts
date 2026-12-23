// The cursor canvas: sized by the pixel ratio up to a ceiling, redrawn
// at the new size when the page changes while the pointer rests, and
// not drawn while the page is hidden (W-WAVE1, motion).
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const EXE = "/opt/pw-browsers/chromium";
let browser: Browser, file: string;

beforeAll(async () => {
  expect(existsSync(EXE)).toBe(true);
  const js = (await build({ stdin: { contents: 'import {'
    + ' marketingMountCursor } from "./src/api";'
    + '(window as any).m = marketingMountCursor(document.getElementById('
    + '"stage")!, "silky", { hints: { reducedMotion: false, coarsePointer:'
    + ' false, lowPower: false, deviceMemoryGb: 8, hardwareConcurrency: 8 '
    + '}, budget: { window: 9999, maxSlow: 9999 } });',
  resolveDir: join(__dirname, ".."), loader: "ts" }, bundle: true,
  alias: { "@payroll/marketing-site-shaders":
    join(__dirname, "../src/shim.ts") }, platform: "browser",
  write: false, format: "iife" })).outputFiles[0]!.text;
  file = join(mkdtempSync(join(tmpdir(), "mf-cur-")), "i.html");
  writeFileSync(file, '<!doctype html><body style="margin:0"><div id='
    + `"stage" style="width:100%;height:300px"></div><script>${js}</script>`);
  browser = await chromium.launch({ executablePath: EXE,
    args: ["--no-sandbox"] });
});
afterAll(async () => { await browser?.close(); });

const width = (p: Page) => p.evaluate(() =>
  document.querySelector("canvas")!.width);
const frames = (p: Page) => p.evaluate(() =>
  (window as unknown as { m: { frames: number } }).m.frames);

describe("the cursor canvas", () => {
  it("follows the pixel ratio to a ceiling and the window's size",
    { timeout: 40000 }, async () => {
      const p = await browser.newPage({ deviceScaleFactor: 3,
        viewport: { width: 600, height: 400 } });
      await p.goto(`file://${file}`);
      await p.mouse.move(100, 100); await p.mouse.move(200, 120);
      await p.waitForTimeout(200);
      expect(await width(p)).toBe(900);
      await p.waitForTimeout(5200);
      await p.setViewportSize({ width: 400, height: 400 });
      await p.waitForTimeout(300);
      expect(await width(p)).toBe(600);
      await p.close();
    });

  it("draws nothing while the page is hidden", async () => {
    const p = await browser.newPage();
    await p.goto(`file://${file}`);
    await p.mouse.move(100, 100);
    await p.waitForTimeout(200);
    await p.evaluate(() => {
      Object.defineProperty(document, "hidden", { configurable: true,
        get: () => true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    const at = await frames(p);
    await p.mouse.move(150, 150); await p.waitForTimeout(400);
    expect(await frames(p)).toBe(at);
    await p.close();
  });
});
