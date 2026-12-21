// Bundles the page harness and opens headless Chromium with software
// WebGL2; shared by the live run and the browser tests.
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
  const r = await build({ entryPoints: [path.join(here, "page.ts")],
    bundle: true, write: false, format: "iife", platform: "browser" });
  return r.outputFiles[0]!.text;
}

export async function openPage(js: string, gpu = true) {
  const browser = await chromium.launch({
    executablePath: process.env["CHROMIUM_PATH"] ?? CHROME,
    args: ["--no-sandbox", ...(gpu ? ["--use-gl=angle",
      "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
      : ["--disable-gpu", "--disable-3d-apis",
        "--disable-webgl"])] });
  const page = await browser.newPage({ viewport:
    { width: 640, height: 360 } });
  await page.goto("about:blank");
  await page.addScriptTag({ content: js });
  return { browser, page };
}
