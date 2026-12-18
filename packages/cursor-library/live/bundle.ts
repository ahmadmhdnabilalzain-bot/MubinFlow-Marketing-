// Bundles the page side for headless Chromium; shared by the live run
// and the tests.
import { build } from "esbuild";
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const CHROME = "/opt/pw-browsers/chromium";

export const chromiumFound = (): boolean =>
  existsSync(process.env["CHROMIUM_PATH"] ?? CHROME);

export async function bundle(): Promise<string> {
  return (await build({ entryPoints: [path.join(here, "page.ts")],
    bundle: true, write: false, format: "iife", platform: "browser",
    alias: { "@payroll/marketing-site-shaders":
      path.join(here, "../src/shim.ts") } })).outputFiles[0]!.text;
}

export async function openPage(js: string, w = 800, h = 500) {
  const browser = await chromium.launch({
    executablePath: process.env["CHROMIUM_PATH"] ?? CHROME,
    args: ["--no-sandbox"] });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto("about:blank");
  await page.addScriptTag({ content: js });
  return { browser, page };
}
