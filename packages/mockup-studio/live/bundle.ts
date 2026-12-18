// Bundles the page for headless Chromium (software WebGL) and opens it.
import { build } from "esbuild";
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const CHROME = "/opt/pw-browsers/chromium";

export const chromiumFound = (): boolean =>
  existsSync(process.env["CHROMIUM_PATH"] ?? CHROME);

export async function bundle(entry = "page.ts"): Promise<string> {
  const r = await build({ entryPoints: [path.join(here, entry)],
    bundle: true, write: false, format: "iife", platform: "browser",
    minify: true });
  return r.outputFiles[0]!.text;
}

export async function openPage(js: string) {
  const browser = await chromium.launch({
    executablePath: process.env["CHROMIUM_PATH"] ?? CHROME,
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 800,
    height: 800 } });
  await page.goto("about:blank");
  await page.addScriptTag({ content: js });
  return { browser, page };
}
