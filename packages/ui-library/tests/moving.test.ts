// Anything that moves by itself for over five seconds can be stopped, by
// keyboard and by touch, and starts stopped when less motion is asked.
// Loading signs are the one exception: they move while work goes on.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import type { Browser, Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARKETING_STRINGS } from "../src";
import { openView, startGallery } from "./harness";

let browser: Browser;
let file: string;
beforeAll(async () => { ({ file, browser } = await startGallery()); });
afterAll(async () => { await browser?.close(); });

/** One element unit's own gallery page, built once. */
const units = new Map<string, Promise<string>>();
function unit(name: string): Promise<string> {
  if (!units.has(name)) units.set(name, build({ entryPoints: [fileURLToPath(
    new URL(`../src/elements/${name}/gallery-page.tsx`, import.meta.url))],
  bundle: true, write: false, format: "iife", jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' } }).then((r) => {
    const f = join(mkdtempSync(join(tmpdir(), "mf-unit-")), "index.html");
    writeFileSync(f, `<!doctype html><meta charset="utf-8"><div id="app">`
      + `</div><script>${r.outputFiles[0]!.text
        .replace(/<\/script/g, "<\\/script")}</script>`);
    return f;
  }));
  return units.get(name)!;
}
async function openUnit(name: string, lang: string, reduced = false) {
  const p = await browser.newPage({ viewport: { width: 390, height: 900 },
    reducedMotion: reduced ? "reduce" : "no-preference" });
  p.setDefaultTimeout(5000);
  await p.goto(`file://${await unit(name)}?lang=${lang}`);
  await p.locator("[data-spec]").first().waitFor();
  return p;
}

const moving = (p: Page) => p.evaluate(() => document.getAnimations()
  .filter((a) => a.playState === "running"
    && (a.effect!.getTiming().duration as number) > 5000).length);

describe.each(["en", "ar"] as const)("moving things in %s", (lang) => {
  const t = MARKETING_STRINGS[lang];
  const marquee = (reduced: boolean) => openView(browser, file,
    { lang, mode: "light", width: 390, only: "logo-marquee", reduced });
  const ticker = async (reduced: boolean) => {
    const p = await openUnit("actions", lang, reduced);
    await p.evaluate(() => document.querySelectorAll("[data-spec]")
      .forEach((s) => { if (s.getAttribute("data-spec") !== "word-ticker")
        s.remove(); }));
    return p;
  };
  describe.each([["logo wall", marquee], ["word ticker", ticker]] as const)(
    "%s", (_, open) => {

    it("runs, and its button stops it", async () => {
      const p = await open(false);
      try {
        expect(await moving(p)).toBeGreaterThan(0);
        const stop = p.getByRole("button", { name: t.pause });
        const box = (await stop.boundingBox())!;
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
        await stop.click();
        await expect.poll(() => moving(p)).toBe(0);
        await p.getByRole("button", { name: t.play }).waitFor();
      } finally { await p.close(); }
    });

    it("starts paused under less motion; the keyboard starts it",
      async () => {
        const p = await open(true);
        try {
          expect(await moving(p)).toBe(0);
          const go = p.getByRole("button", { name: t.play });
          await go.focus();
          await p.keyboard.press("Enter");
          await expect.poll(() => moving(p)).toBeGreaterThan(0);
          await p.getByRole("button", { name: t.pause }).waitFor();
        } finally { await p.close(); }
      });
  });
});

/** Signs that say work is going on. */
const LOADING = '[class*="mfb-ld"], [class*="skeleton"], [class*="mfe-sk"],'
  + ' [class*="mfe-load"], [class*="mfe-ring"], [data-phase="busy"],'
  + ' .mfb-btn-busy,'
  + ' [aria-busy="true"]';

describe("decoration runs out within five seconds", () => {
  it.each(["actions", "feedback", "bank-motion", "bank-surface",
    "bank-press", "bank-control"])("%s", async (name) => {
    const p = await openUnit(name, "en");
    try {
      const long = await p.evaluate((LOADING) => [...new Set(document
        .getAnimations().flatMap((a) => {
          const el = (a.effect as KeyframeEffect).target as Element;
          const end = a.effect!.getComputedTiming().endTime as number;
          if (end <= 5000 || el.closest(".mfe-ticker")) return [];
          // loading signs
          if (el.closest(LOADING)) return [];
          return [`${el.getAttribute("class")} ${(a as CSSAnimation)
            .animationName}`];
        }))].slice(0, 8), LOADING);
      expect(long).toEqual([]);
    } finally { await p.close(); }
  });
});
