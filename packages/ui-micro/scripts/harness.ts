// Shared by the browser tests and the proof script: build the gallery
// once, open it in Chromium, inject the audit, read results back.
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium, type Browser, type Page } from "playwright-core";
import { buildGallery } from "./build-gallery";
import type { Issue } from "./audit";

const here = dirname(fileURLToPath(import.meta.url));

export function chromiumPath(): string {
  const p = ["/opt/pw-browsers/chromium", process.env["CHROMIUM_PATH"] ?? ""]
    .find((x) => x && existsSync(x));
  if (!p) throw new Error("no Chromium found; set CHROMIUM_PATH");
  return p;
}

export type View = { lang: "en" | "ar"; mode: "light" | "dark";
  width: number; reduced?: boolean; only?: string };
export const viewName = (v: View) =>
  `${v.lang}-${v.mode}-${v.width}${v.reduced ? "-reduced" : ""}`;

let auditJs: string | undefined;
async function auditScript(): Promise<string> {
  auditJs ??= (await build({ entryPoints: [resolve(here, "audit.ts")],
    bundle: true, write: false, format: "iife", globalName: "MicroAudit",
    target: "es2022" })).outputFiles[0]!.text;
  return auditJs;
}

export async function startGallery(): Promise<{ file: string;
  browser: Browser }> {
  const file = await buildGallery(mkdtempSync(join(tmpdir(), "mu-gal-")));
  const browser = await chromium.launch({
    executablePath: chromiumPath(), args: ["--no-sandbox"] });
  return { file, browser };
}

export async function openView(b: Browser, file: string, v: View,
  height = 900): Promise<Page> {
  const page = await b.newPage({ viewport: { width: v.width, height },
    reducedMotion: v.reduced ? "reduce" : "no-preference" });
  const q = new URLSearchParams({ lang: v.lang, mode: v.mode,
    ...(v.only ? { only: v.only } : {}) });
  page.setDefaultTimeout(5000);
  await page.goto(`file://${file}?${q}`);
  await page.waitForSelector("[data-spec]");
  await page.addScriptTag({ content: await auditScript() });
  return page;
}

/** Every measured check, over all samples on an open gallery page. */
export async function auditAll(page: Page): Promise<Issue[]> {
  return page.evaluate(() => {
    const a = (window as unknown as { MicroAudit: Record<string,
      () => Issue[]> }).MicroAudit;
    return [...a["targets"]!(), ...a["names"]!(), ...a["contrast"]!(),
      ...a["overflow"]!()];
  });
}
