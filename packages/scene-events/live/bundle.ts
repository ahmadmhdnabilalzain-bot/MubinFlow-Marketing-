// Bundles the page and opens headless Chromium; shared by the live run
// and the browser test.
import { build } from "esbuild";
import { chromium, type Browser, type BrowserContext, type Page }
  from "playwright-core";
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

export const launch = (): Promise<Browser> => chromium.launch({
  executablePath: process.env["CHROMIUM_PATH"] ?? CHROME,
  args: ["--no-sandbox"] });

export interface Visitor { width: number; height: number;
  reduced?: boolean; touch?: boolean }

export async function visit(browser: Browser, js: string,
  v: Visitor): Promise<{ ctx: BrowserContext; page: Page }> {
  const ctx = await browser.newContext({
    viewport: { width: v.width, height: v.height },
    reducedMotion: v.reduced ? "reduce" : "no-preference",
    hasTouch: v.touch ?? false, isMobile: v.touch ?? false });
  const page = await ctx.newPage();
  await page.goto("about:blank");
  await page.addScriptTag({ content: js });
  await page.evaluate(() => (globalThis as unknown as {
    P: { build: () => void } }).P.build());
  return { ctx, page };
}

/** Call a method of the page's `P` and return its result. */
export async function P<T>(page: Page, fn: string,
  ...a: unknown[]): Promise<T> {
  type Fns = Record<string, (...x: unknown[]) => unknown>;
  const run = ([f, args]: [string, unknown[]]) =>
    (globalThis as unknown as { P: Fns }).P[f]!(...args);
  return (await page.evaluate(run, [fn, a] as [string, unknown[]])) as T;
}
