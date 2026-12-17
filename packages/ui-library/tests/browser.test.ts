// Every component in a real browser (Chromium), in English and Arabic,
// light and dark, at phone and desktop width: names, ids, references,
// headings, 44px targets, text contrast, overflow and reduced motion.
import type { Browser } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARKETING_SPECS, type MarketingIssue } from "../src";
import { auditAll, openView, startGallery, type View } from "./harness";

const VIEWS: View[] = [];
for (const lang of ["en", "ar"] as const)
  for (const mode of ["light", "dark"] as const)
    for (const width of [390, 1440]) VIEWS.push({ lang, mode, width });
const name = (v: View) => `${v.lang} ${v.mode} ${v.width}px`;

// Runs in the page: elements that stick out past the window and are
// not inside a box that clips or scrolls them. Returns spec ids.
function sideways(): string[] {
  const bad = new Set<string>();
  const clipped = (e: Element): boolean => {
    for (let n = e.parentElement; n && n !== document.body;
      n = n.parentElement) {
      const o = getComputedStyle(n).overflowX;
      if (o !== "visible") return true;
    }
    return false;
  };
  document.querySelectorAll("[data-sample] *").forEach((e) => {
    if (e.closest("svg") || e.closest("[aria-hidden=true]")) return;
    const r = e.getBoundingClientRect();
    if ((r.right > innerWidth + 1 || r.left < -1) && !clipped(e))
      bad.add(e.closest("[data-spec]")!.getAttribute("data-spec")!);
  });
  if (document.documentElement.scrollWidth > innerWidth) bad.add("PAGE");
  return [...bad];
}

let browser: Browser;
let file: string;
const audits = new Map<string, Record<string, MarketingIssue[]>>();
const overflow = new Map<string, string[]>();

beforeAll(async () => {
  ({ file, browser } = await startGallery());
  for (const v of VIEWS) {
    const page = await openView(browser, file, v);
    audits.set(name(v), await auditAll(page));
    overflow.set(name(v), await page.evaluate(sideways));
    await page.close();
  }
});
afterAll(async () => { await browser?.close(); });

describe.each(MARKETING_SPECS.map((s) => [s.id] as const))("%s", (id) => {
  it.each(VIEWS.map((v) => [name(v)] as const))(
    "passes the audit at %s", (view) => {
      expect(audits.get(view)![id]).toEqual([]);
    });
  it.each(VIEWS.map((v) => [name(v)] as const))(
    "does not overflow sideways at %s", (view) => {
      expect(overflow.get(view)).not.toContain(id);
      expect(overflow.get(view)).not.toContain("PAGE");
    });
});

describe("reduced motion", () => {
  it("runs no animation when the visitor asks for none", async () => {
    for (const lang of ["en", "ar"] as const) {
      const page = await openView(browser, file,
        { lang, mode: "light", width: 1440, reduced: true });
      await page.waitForTimeout(300);
      const n = await page.evaluate(() => document.getAnimations()
        .filter((a) => a.playState === "running").length);
      await page.close();
      expect(n).toBe(0);
    }
  });
  it("does animate when motion is allowed (the check can fail)",
    async () => {
      const page = await openView(browser, file,
        { lang: "en", mode: "light", width: 1440 });
      const n = await page.evaluate(() => document.getAnimations().length);
      await page.close();
      expect(n).toBeGreaterThan(0);
    });
});

describe("direction", () => {
  const side = async (lang: "en" | "ar") => {
    const page = await openView(browser, file, { lang, mode: "light",
      width: 1440, only: "hero-split" });
    const r = await page.evaluate(() => {
      const t = document.querySelector(".mf-hero-copy")!
        .getBoundingClientRect();
      const m = document.querySelector(".mf-hero-media")!
        .getBoundingClientRect();
      return { textLeft: t.left, mediaLeft: m.left };
    });
    await page.close();
    return r;
  };
  it("puts the text first on the left in English", async () => {
    const r = await side("en");
    expect(r.textLeft).toBeLessThan(r.mediaLeft);
  });
  it("mirrors the split in Arabic", async () => {
    const r = await side("ar");
    expect(r.textLeft).toBeGreaterThan(r.mediaLeft);
  });
});
