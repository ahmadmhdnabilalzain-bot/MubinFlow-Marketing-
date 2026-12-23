// Test and proof harness: bundle the module for the page, open Chromium.
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { findChromium } from "../../../../site-look/src/chromium";

export async function bundle(): Promise<string> {
  const r = await build({
    entryPoints: [new URL("./index.ts", import.meta.url).pathname],
    bundle: true, write: false, format: "iife", globalName: "TM",
    target: "es2022",
  });
  return r.outputFiles[0]!.text;
}

export const launch = (): Promise<Browser> => chromium.launch({
  ...(findChromium() ? { executablePath: findChromium()! } : {}),
  args: ["--no-sandbox"],
});

export async function openWith(b: Browser, js: string, html: string,
  o: { width?: number; reduce?: boolean } = {}): Promise<Page> {
  const ctx = await b.newContext({
    viewport: { width: o.width ?? 1440, height: 900 },
    reducedMotion: o.reduce ? "reduce" : "no-preference",
  });
  const p = await ctx.newPage();
  await p.setContent(`<!doctype html><html><body>${html}</body></html>`);
  await p.addScriptTag({ content: js });
  return p;
}
