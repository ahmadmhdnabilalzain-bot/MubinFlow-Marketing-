// Bundles the mount for a page and opens headless Chromium; shared by
// the live run and the browser test.
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { formFromPath, type FormShape } from "../src/form";
import type { MountOptions } from "../src/mount";

const here = path.dirname(fileURLToPath(import.meta.url));
const CHROME = "/opt/pw-browsers/chromium";

export const chromiumFound = (): boolean =>
  existsSync(process.env["CHROMIUM_PATH"] ?? CHROME);

export async function bundle(): Promise<string> {
  const r = await build({ entryPoints: [path.join(here, "page.ts")],
    bundle: true, write: false, format: "iife", platform: "browser" });
  return r.outputFiles[0]!.text;
}

export const launch = (): Promise<Browser> => chromium.launch({
  executablePath: process.env["CHROMIUM_PATH"] ?? CHROME,
  args: ["--no-sandbox"] });

export const STAR = "M50 0 L61 35 L98 35 L68 57 L79 91 L50 70 L21 91 "
  + "L32 57 L2 35 L39 35 Z";

/** A page with the shape mounted; `reduced` sets the visitor's setting. */
export async function openPage(browser: Browser, js: string,
  reduced: boolean, shape?: FormShape, o: MountOptions = {}):
  Promise<Page> {
  const s = shape ?? formFromPath(STAR, { width: 640, height: 360,
    count: 1800 });
  const ctx = await browser.newContext({ viewport: { width: s.width,
    height: s.height + 80 },
    reducedMotion: reduced ? "reduce" : "no-preference" });
  const page = await ctx.newPage();
  await page.goto("about:blank");
  await page.addScriptTag({ content: js });
  await page.evaluate(([h, w, ht, op]) => (globalThis as unknown as {
    PF: { mount: (...a: unknown[]) => void } })
    .PF.mount(h, w, ht, op), [Array.from(s.home), s.width, s.height,
    { colour: "#f5d28a", ...o }] as const);
  return page;
}
