// Every control in Chromium: English and Arabic, light and dark, phone
// and desktop. Measured: 44 px targets, names, text contrast, overflow.
import type { Browser } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MICRO_SPECS } from "../src";
import type { Issue } from "../scripts/audit";
import { auditAll, openView, startGallery, viewName, type View }
  from "../scripts/harness";

const VIEWS: View[] = [];
for (const lang of ["en", "ar"] as const)
  for (const mode of ["light", "dark"] as const)
    for (const width of [390, 1440]) VIEWS.push({ lang, mode, width });

let browser: Browser;
const issues = new Map<string, Issue[]>();
const dirs = new Map<string, string>();
const drawn = new Map<string, string[]>();

beforeAll(async () => {
  const g = await startGallery();
  browser = g.browser;
  for (const v of VIEWS) {
    const page = await openView(browser, g.file, v);
    issues.set(viewName(v), await auditAll(page));
    drawn.set(viewName(v), await page.evaluate(() =>
      [...document.querySelectorAll("[data-spec]")].filter((s) =>
        s.querySelector("[data-sample] *")).map((s) =>
        s.getAttribute("data-spec")!)));
    dirs.set(viewName(v), await page.evaluate(() =>
      document.documentElement.dir + "/" + document.documentElement.lang
      + "/" + document.documentElement.dataset["mode"]));
    await page.close();
  }
});
afterAll(async () => { await browser?.close(); });

describe.each(MICRO_SPECS.map((s) => [s.id] as const))("%s", (id) => {
  it.each(VIEWS.map((v) => [viewName(v)] as const))(
    "passes the audit at %s", (view) => {
      // a sample that never drew has nothing to find fault with
      expect(drawn.get(view)).toContain(id);
      expect(issues.get(view)!.filter((i) => i.spec === id)).toEqual([]);
    });
});

describe("page", () => {
  it.each(VIEWS.map((v) => [viewName(v), v] as const))(
    "sets direction, language and mode at %s", (name, v) => {
      const rtl = v.lang === "ar" ? "rtl" : "ltr";
      expect(dirs.get(name)).toBe(`${rtl}/${v.lang}/${v.mode}`);
    });
  it.each(VIEWS.map((v) => [viewName(v)] as const))(
    "has no sideways scroll at %s", (name) => {
      expect(issues.get(name)!.filter((i) => i.spec === "PAGE")).toEqual([]);
    });
});
