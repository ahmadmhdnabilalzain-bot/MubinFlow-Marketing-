// Shared by the browser tests and the capture script: build the
// gallery once, open it in Chromium, read results back.
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";
import { buildGallery } from "../scripts/build-gallery";
import type { MarketingIssue } from "../src/audit";

export const CHROMIUM_PATHS = ["/opt/pw-browsers/chromium",
  process.env["CHROMIUM_PATH"] ?? ""].filter(Boolean);

export function chromiumPath(): string {
  const p = CHROMIUM_PATHS.find((x) => existsSync(x));
  if (!p) throw new Error("no Chromium found; set CHROMIUM_PATH");
  return p;
}

export type View = { lang: "en" | "ar"; mode: "light" | "dark";
  width: number; reduced?: boolean; only?: string };

export async function startGallery(): Promise<{ file: string;
  browser: Browser }> {
  const file = await buildGallery(mkdtempSync(join(tmpdir(), "mf-gal-")));
  const browser = await chromium.launch({
    executablePath: chromiumPath(), args: ["--no-sandbox"] });
  return { file, browser };
}

export async function openView(b: Browser, file: string, v: View):
  Promise<Page> {
  const page = await b.newPage({ viewport: { width: v.width,
    height: 900 }, reducedMotion: v.reduced ? "reduce" : "no-preference" });
  const q = new URLSearchParams({ lang: v.lang, mode: v.mode,
    ...(v.only ? { only: v.only } : {}) });
  page.setDefaultTimeout(5000);
  await page.goto(`file://${file}?${q}`);
  await page.waitForSelector("[data-spec]");
  return page;
}

/** Audit every sample on an open gallery page; issues by spec id. */
export async function auditAll(page: Page):
  Promise<Record<string, MarketingIssue[]>> {
  return page.evaluate(() => {
    const w = window as unknown as { marketingAudit:
      (r: Element) => MarketingIssue[] };
    const out: Record<string, MarketingIssue[]> = {};
    document.querySelectorAll("[data-spec]").forEach((s) => {
      out[s.getAttribute("data-spec")!] = w.marketingAudit(
        s.querySelector("[data-sample]")!);
    });
    return out;
  });
}
