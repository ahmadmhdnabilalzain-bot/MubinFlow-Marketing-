// Bundles the library's runtime for a page and opens headless Chromium
// with software WebGL2; shared by the live run and the tests.
import { build } from "esbuild";
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
// The workflow names the browser in MARKETING_STUDIO_CHROMIUM.
const chrome = (): string => process.env["MARKETING_STUDIO_CHROMIUM"]
  ?? process.env["CHROMIUM_PATH"] ?? "/opt/pw-browsers/chromium";

export const chromiumFound = (): boolean => existsSync(chrome());

export async function bundle(): Promise<string> {
  const mk = async (entry: string) => (await build({
    entryPoints: [path.join(here, entry)], bundle: true, write: false,
    format: "iife", platform: "browser",
    alias: { "@payroll/marketing-site-shaders":
      path.join(here, "shim.ts") } })).outputFiles[0]!.text;
  return (await mk("page.ts")) + "\n" + (await mk("browser.ts"));
}

export async function openPage(js: string) {
  const browser = await chromium.launch({
    executablePath: chrome(),
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader"] });
  const page = await browser.newPage({ viewport:
    { width: 640, height: 360 } });
  await page.goto("about:blank");
  await page.addScriptTag({ content: js });
  return { browser, page };
}
