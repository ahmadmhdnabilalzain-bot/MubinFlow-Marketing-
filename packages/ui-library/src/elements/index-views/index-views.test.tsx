import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MarketingProvider } from "../../context";
import { chromiumPath } from "../../../tests/harness";
import { CSS_INDEX_VIEWS, IndexViews, INDEX_VIEWS, SAMPLE_ITEMS,
  nextIndex } from "./index";
import { buildIndexPage } from "./page";

const render = (lang: "en" | "ar", view: (typeof INDEX_VIEWS)[number]) =>
  renderToStaticMarkup(
    <MarketingProvider lang={lang} withStyles={false}>
      <IndexViews items={SAMPLE_ITEMS[lang]} defaultView={view} />
    </MarketingProvider>);

describe("the three views share one data list", () => {
  it.each(INDEX_VIEWS)("%s shows every item once, in order", (v) => {
    const html = render("en", v);
    const titles = [...html.matchAll(/mfv-title">([^<]+)</g)]
      .map((m) => m[1]);
    expect(titles).toEqual(SAMPLE_ITEMS.en.map((i) => i.title));
    expect(html).toContain(`data-view="${v}"`);
  });
  it("the list markup is the same in all three views", () => {
    const body = (v: (typeof INDEX_VIEWS)[number]) =>
      render("en", v).replace(/data-view="\w+"/, "")
        .replace(/aria-pressed="\w+"/g, "");
    expect(body("horizontal")).toBe(body("vertical"));
    expect(body("grid")).toBe(body("vertical"));
  });
});

describe("keyboard", () => {
  it("vertical moves with up and down, not sideways", () => {
    expect(nextIndex("ArrowDown", 1, 6, "vertical", "ltr")).toBe(2);
    expect(nextIndex("ArrowUp", 1, 6, "vertical", "ltr")).toBe(0);
    expect(nextIndex("ArrowRight", 1, 6, "vertical", "ltr")).toBeNull();
  });
  it("horizontal moves left and right; right to left reverses", () => {
    expect(nextIndex("ArrowRight", 1, 6, "horizontal", "ltr")).toBe(2);
    expect(nextIndex("ArrowRight", 1, 6, "horizontal", "rtl")).toBe(0);
    expect(nextIndex("ArrowLeft", 1, 6, "horizontal", "rtl")).toBe(2);
    expect(nextIndex("ArrowDown", 1, 6, "horizontal", "ltr")).toBeNull();
  });
  it("the grid moves a row at a time and stops at the ends", () => {
    expect(nextIndex("ArrowDown", 0, 6, "grid", "ltr", 3)).toBe(3);
    expect(nextIndex("ArrowDown", 4, 6, "grid", "ltr", 3)).toBe(5);
    expect(nextIndex("ArrowUp", 1, 6, "grid", "ltr", 3)).toBe(0);
    expect(nextIndex("ArrowLeft", 0, 6, "grid", "ltr", 3)).toBe(0);
    expect(nextIndex("Home", 4, 6, "grid", "ltr", 3)).toBe(0);
    expect(nextIndex("End", 1, 6, "grid", "ltr", 3)).toBe(5);
    expect(nextIndex("Enter", 1, 6, "grid", "ltr", 3)).toBeNull();
    expect(nextIndex("End", 0, 0, "grid", "ltr", 3)).toBeNull();
  });
});

describe("Arabic and motion in the sheet", () => {
  it("renders right to left with Arabic digits and Arabic words", () => {
    const html = render("ar", "vertical");
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("٠١");
    expect(html).toContain("قائمة");
    expect(html).not.toMatch(/mfv-no[^>]*>\d/);
  });
  it("uses logical properties and never letter-spacing", () => {
    expect(CSS_INDEX_VIEWS).not.toMatch(/letter-spacing/);
    expect(CSS_INDEX_VIEWS).not.toMatch(/(margin|padding)-(left|right)/);
    expect(CSS_INDEX_VIEWS).not.toMatch(/(?<![-\w])(left|right):/);
  });
  it("stops motion under reduced motion", () => {
    expect(CSS_INDEX_VIEWS).toMatch(
      /prefers-reduced-motion:reduce\)\{[\s\S]*transition:none/);
  });
});

describe("in Chromium", () => {
  let browser: Browser;
  let file: string;
  beforeAll(async () => {
    file = await buildIndexPage(mkdtempSync(join(tmpdir(), "mf-iv-")));
    browser = await chromium.launch({ executablePath: chromiumPath(),
      args: ["--no-sandbox"] });
  });
  afterAll(async () => { await browser.close(); });

  async function open(q: string, o: { reduced?: boolean; w?: number } = {}):
    Promise<Page> {
    const page = await browser.newPage({
      viewport: { width: o.w ?? 1280, height: 800 },
      reducedMotion: o.reduced ? "reduce" : "no-preference" });
    page.setDefaultTimeout(5000);
    await page.goto(`file://${file}?${q}`);
    await page.waitForSelector(".mfv-item");
    return page;
  }
  const focused = (p: Page) => p.evaluate(
    () => document.activeElement?.querySelector(".mfv-title")?.textContent);

  it("arrow keys move focus; the switch changes the view", async () => {
    const page = await open("lang=en");
    await page.focus(".mfv-item");
    await page.keyboard.press("ArrowDown");
    expect(await focused(page)).toBe(SAMPLE_ITEMS.en[1]!.title);
    await page.keyboard.press("End");
    expect(await focused(page)).toBe(SAMPLE_ITEMS.en[5]!.title);
    await page.click("button:has-text('Row')");
    expect(await page.getAttribute(".mfv", "data-view"))
      .toBe("horizontal");
    await page.focus(".mfv-item");
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe(SAMPLE_ITEMS.en[1]!.title);
    await page.close();
  });
  it("in Arabic the sideways arrows are reversed", async () => {
    const page = await open("lang=ar");
    await page.click("button:has-text('صف')");
    await page.focus(".mfv-item");
    await page.keyboard.press("ArrowLeft");
    expect(await focused(page)).toBe(SAMPLE_ITEMS.ar[1]!.title);
    expect(await page.evaluate(() => getComputedStyle(
      document.querySelector(".mfv")!).direction)).toBe("rtl");
    await page.close();
  });
  it("the grid steps by its real column count", async () => {
    const page = await open("lang=en");
    await page.click("button:has-text('Grid')");
    const cols = await page.evaluate(() => getComputedStyle(
      document.querySelector(".mfv-list")!).gridTemplateColumns
      .split(" ").length);
    expect(cols).toBeGreaterThan(1);
    await page.focus(".mfv-item");
    await page.keyboard.press("ArrowDown");
    expect(await focused(page)).toBe(SAMPLE_ITEMS.en[cols]!.title);
    await page.close();
  });
  it("no sideways scroll on a phone; a row scrolls inside its list",
    async () => {
      const page = await open("lang=en", { w: 375 });
      for (const v of ["Grid", "Row", "List"]) {
        await page.click(`button:has-text('${v}')`);
        expect(await page.evaluate(() => document.documentElement
          .scrollWidth <= innerWidth)).toBe(true);
      }
      await page.close();
    });
  it("reduced motion removes the hover movement", async () => {
    const still = await open("lang=en", { reduced: true });
    await still.hover(".mfv-item");
    expect(await still.evaluate(() => getComputedStyle(
      document.querySelector(".mfv-item")!).transitionDuration))
      .toBe("0s");
    await still.close();
    const moving = await open("lang=en");
    expect(await moving.evaluate(() => getComputedStyle(
      document.querySelector(".mfv-item")!).transitionDuration))
      .not.toBe("0s");
    await moving.close();
  });
});
