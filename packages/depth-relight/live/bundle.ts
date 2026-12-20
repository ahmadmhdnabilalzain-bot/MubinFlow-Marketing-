// Bundles the relight's browser runtime for a page and opens headless
// Chromium with software WebGL2; shared by the live run and the tests.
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
  return (await build({ entryPoints: [path.join(here, "browser.ts")],
    bundle: true, write: false, format: "iife", platform: "browser" }))
    .outputFiles[0]!.text;
}

export async function openPage(js: string) {
  const browser = await chromium.launch({
    executablePath: process.env["CHROMIUM_PATH"] ?? CHROME,
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader"] });
  const page = await browser.newPage({ viewport:
    { width: 640, height: 360 } });
  await page.goto("about:blank");
  await page.addScriptTag({ content: js });
  return { browser, page };
}
