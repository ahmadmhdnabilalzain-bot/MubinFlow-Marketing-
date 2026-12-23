// Real-browser checks of the built site: the forms of the hero, the
// pointer light, the menu filter, right-to-left layout and the
// one-action rule. Skipped where no Chromium is installed.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findChromium } from "../../site-look/src/chromium";
import { serve, type Served } from "../../site-judge/src/server";
import { buildSite } from "../scripts/build";

const exe = findChromium();
const run = exe ? describe : describe.skip;
let srv: Served, b: Browser;
const url = (p: string): string => srv.url.replace(/\/$/, "") + p;

beforeAll(async () => {
  if (!exe) return;
  srv = await serve(await buildSite(mkdtempSync(join(tmpdir(), "cafe-"))));
  b = await chromium.launch({ executablePath: exe, args: ["--no-sandbox",
    "--use-gl=angle", "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
});
afterAll(async () => { await b?.close(); await srv?.close(); });

async function open(path: string, o: { w?: number; h?: number;
  reduced?: boolean; noGL?: boolean; mobile?: boolean } = {}):
  Promise<Page> {
  const ctx = await b.newContext({
    viewport: { width: o.w ?? 1440, height: o.h ?? 900 },
    reducedMotion: o.reduced ? "reduce" : "no-preference",
    ...(o.mobile ? { isMobile: true, hasTouch: true } : {}) });
  if (o.noGL) await ctx.addInitScript(
    "HTMLCanvasElement.prototype.getContext=()=>null");
  const p = await ctx.newPage();
  await p.goto(url(path));
  return p;
}
const stage = (p: Page) => p.locator("[data-stage]");

run("the hero forms", () => {
  it("full: the 3D bag takes over from the poster", async () => {
    const p = await open("/");
    await p.waitForSelector("[data-stage][data-ready]", { timeout: 30000 });
    expect(await stage(p).getAttribute("data-form")).toBe("full");
    expect(await p.locator("[data-stage] canvas").count()).toBe(1);
    await p.context().close();
  });
  it("the pointer moves the light", async () => {
    const p = await open("/");
    await p.waitForSelector("[data-stage][data-ready]", { timeout: 30000 });
    const box = (await stage(p).boundingBox())!;
    await p.mouse.move(box.x + 20, box.y + 20, { steps: 4 });
    const a = await stage(p).getAttribute("data-light");
    await p.mouse.move(box.x + box.width - 20, box.y + box.height - 20,
      { steps: 4 });
    const c = await stage(p).getAttribute("data-light");
    expect(a).not.toBeNull();
    expect(c).not.toBe(a);
    await p.context().close();
  });
  it("reduced motion asked for later: the pointer lets the light be",
    async () => {
      const p = await open("/");
      await p.waitForSelector("[data-stage][data-ready]", { timeout: 30000 });
      const box = (await stage(p).boundingBox())!;
      await p.mouse.move(box.x + 20, box.y + 20, { steps: 4 });
      const a = await stage(p).getAttribute("data-light");
      expect(a).not.toBeNull();
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.mouse.move(box.x + box.width - 20, box.y + box.height - 20,
        { steps: 4 });
      expect(await stage(p).getAttribute("data-light")).toBe(a);
      await p.context().close();
    });
  it("still: reduced motion draws one calm frame, no loop", async () => {
    const p = await open("/", { reduced: true });
    await p.waitForSelector("[data-stage][data-ready]", { timeout: 30000 });
    expect(await stage(p).getAttribute("data-form")).toBe("still");
    const n = await p.evaluate(
      "window.__cafe.hero.frames()") as number;
    await p.waitForTimeout(600);
    expect(await p.evaluate("window.__cafe.hero.frames()")).toBe(n);
    await p.context().close();
  });
  it("static: no WebGL keeps the poster and loads no 3D", async () => {
    const p = await open("/", { noGL: true });
    await p.waitForTimeout(1200);
    expect(await p.locator("[data-stage] canvas").count()).toBe(0);
    expect(await p.locator("[data-stage] .poster svg").isVisible())
      .toBe(true);
    await p.context().close();
  });
  it("the poster is in the first HTML, before any script", async () => {
    const r = await fetch(url("/"));
    expect(await r.text()).toContain('<svg xmlns=');
  });
  it("phone form on a narrow touch screen", async () => {
    const p = await open("/", { w: 390, h: 844, mobile: true });
    await p.waitForSelector("[data-stage][data-ready]", { timeout: 30000 });
    expect(await stage(p).getAttribute("data-form")).toBe("phone");
    await p.context().close();
  });
});

run("the pinned story", () => {
  const at = async (p: Page, q: number) => {
    await p.evaluate(`scrollTo(0, Math.round(${q} * (document.querySelector(
      "[data-story]").offsetHeight - innerHeight)))`);
    await p.waitForTimeout(700);
    return p.evaluate(`[document.querySelector("[data-story]").dataset.beat,
      ...["b1", "b2", "b3"].map((c) => +getComputedStyle(document
      .querySelector("." + c)).opacity)]`) as Promise<[string, ...number[]]>;
  };
  it("shows the hero, then the origin card, then the roast curve", async () => {
    const p = await open("/");
    await p.waitForSelector("[data-stage][data-ready]", { timeout: 30000 });
    expect(await p.evaluate("document.querySelector('[data-story]')" +
      ".classList.contains('pinned')")).toBe(true);
    const [b0, a1, a2, a3] = await at(p, 0);
    expect([b0, a1, a2, a3]).toEqual(["1", 1, 0, 0]);
    const mid = await at(p, 0.5);
    expect(mid[0]).toBe("2");
    expect(mid[2]).toBe(1);
    expect(mid[1]).toBe(0);
    const end = await at(p, 1);
    expect(end[0]).toBe("3");
    expect(end[3]).toBe(1);
    await p.context().close();
  });
  it("keeps the action clickable while the story is pinned", async () => {
    const p = await open("/");
    await p.waitForTimeout(800);
    await p.click(".btn-primary");
    await p.waitForURL("**/menu.html");
    await p.context().close();
  });
  it("is not pinned for reduced motion: three plain sections", async () => {
    const p = await open("/", { reduced: true });
    await p.waitForTimeout(800);
    expect(await p.evaluate("document.querySelector('[data-story]')" +
      ".classList.contains('pinned')")).toBe(false);
    const o = await p.evaluate("['b1','b2','b3'].map((c) => +" +
      "getComputedStyle(document.querySelector('.' + c)).opacity)");
    expect(o).toEqual([1, 1, 1]);
    await p.context().close();
  });
  it("is not pinned on a phone: the same content, stacked", async () => {
    const p = await open("/", { w: 390, h: 844, mobile: true });
    await p.waitForTimeout(800);
    expect(await p.evaluate("document.querySelector('[data-story]')" +
      ".classList.contains('pinned')")).toBe(false);
    await p.context().close();
  });
  it("shows the same three beats in Arabic", async () => {
    const p = await open("/ar/index.html");
    await p.waitForSelector("[data-stage][data-ready]", { timeout: 30000 });
    expect((await at(p, 0.5))[0]).toBe("2");
    await p.context().close();
  });
});

run("the pages", () => {
  it("the menu filter hides what is not chosen", async () => {
    const p = await open("/menu.html");
    await p.click('[data-filter="cold"]');
    expect(await p.locator("[data-kind]:visible").count()).toBe(2);
    await p.click('[data-filter="all"]');
    expect(await p.locator("[data-kind]:visible").count()).toBe(7);
    await p.context().close();
  });
  it("Arabic is right to left and does not scroll sideways", async () => {
    for (const f of ["index", "menu", "visit"]) {
      const p = await open(`/ar/${f}.html`, { w: 390, h: 844 });
      expect(await p.evaluate("getComputedStyle(document." +
        "documentElement).direction")).toBe("rtl");
      expect(await p.evaluate("document.documentElement.scrollWidth <= " +
        "innerWidth + 1")).toBe(true);
      await p.context().close();
    }
  });
  it("the three roast steps show once scrolled to", async () => {
    const p = await open("/");
    await p.waitForTimeout(1200);
    await p.evaluate("document.querySelector('.craft').scrollIntoView()");
    await p.waitForTimeout(1500);
    const o = await p.evaluate("[...document.querySelectorAll('.craft')]" +
      ".map((e) => getComputedStyle(e).opacity)");
    expect(o).toEqual(["1", "1", "1"]);
    await p.context().close();
  });
  it("?lang=ar on an English page lands on the Arabic page", async () => {
    const p = await open("/menu.html?lang=ar");
    expect(p.url()).toContain("/ar/menu.html");
    await p.context().close();
  });
  it("every control is 44 px or more on a phone", async () => {
    for (const lang of ["", "ar/"]) {
      for (const f of ["index", "menu", "visit"]) {
        const p = await open(`/${lang}${f}.html`, { w: 390, h: 844 });
        const small = await p.evaluate(`[...document.querySelectorAll(
          "a[href], button")].filter((e) => { const r =
          e.getBoundingClientRect(); return r.width > 0 &&
          (r.height < 43.5 || r.width < 43.5) && !e.classList
          .contains("skip"); }).map((e) => e.textContent.trim() + " " +
          Math.round(e.getBoundingClientRect().width) + "x" + Math.round(
          e.getBoundingClientRect().height))`);
        expect(small, `${lang}${f}`).toEqual([]);
        await p.context().close();
      }
    }
  });
  for (const [w, h] of [[390, 844], [1440, 900]] as const) {
    it(`one primary action above the fold at ${w} px`, async () => {
      for (const lang of ["", "ar/"]) {
        for (const f of ["index", "menu", "visit"]) {
          const p = await open(`/${lang}${f}.html`, { w, h });
          const visible = await p.evaluate(`[...document.querySelectorAll(
            ".btn-primary")].filter((e) => { const r =
            e.getBoundingClientRect(); return r.top >= 0 &&
            r.bottom <= innerHeight; }).length`);
          expect(visible, `${lang}${f}`).toBe(1);
          await p.context().close();
        }
      }
    });
  }
});
