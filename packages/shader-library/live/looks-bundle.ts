// Bundle for the looks page and open it (same Chromium as the rest).
import { build } from "esbuild";
import { chromium } from "playwright-core";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const CHROME = "/opt/pw-browsers/chromium";

export async function looksBundle(): Promise<string> {
  return (await build({ entryPoints: [path.join(here, "looks-page.ts")],
    bundle: true, write: false, format: "iife", platform: "browser",
    alias: { "@payroll/marketing-site-shaders":
      path.join(here, "shim.ts") } })).outputFiles[0]!.text;
}

export async function openLooks() {
  const browser = await chromium.launch({
    executablePath: process.env["CHROMIUM_PATH"] ?? CHROME,
    args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader"] });
  const page = await browser.newPage({ viewport:
    { width: 640, height: 360 } });
  await page.goto("about:blank");
  await page.addScriptTag({ content: await looksBundle() });
  const frame = async (row: unknown, over: object, t: number, w: number,
    h: number, type = "image/png"): Promise<Buffer> => {
    const url = await page.evaluate(([r, o, tt, ww, hh, ty]) =>
      (globalThis as unknown as { LOOKS: { frame: (...a: unknown[]) =>
        string } }).LOOKS.frame(r, o, tt, ww, hh, ty),
    [row, over, t, w, h, type] as const) as string;
    return Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
  };
  return { browser, page, frame };
}
