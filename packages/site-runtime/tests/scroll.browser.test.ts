import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { NO_WEBGL, launch, serve, type Site } from "./serve";

let site: Site, browser: Browser;
beforeAll(async () => { site = await serve(); browser = await launch(); });
afterAll(async () => { await browser.close(); site.close(); });

async function open(path: string, ctx: Parameters<Browser["newContext"]>[0]
  = {}, init?: string) {
  const c = await browser.newContext(ctx);
  if (init) await c.addInitScript(init);
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(site.url + path);
  await p.waitForFunction(() => "clip" in
    ((window as never as { __scroll: object }).__scroll ?? {}));
  return { c, p, errors };
}
const form = (p: Page) => p.evaluate(() =>
  (window as never as { __scroll: { form: string } }).__scroll.form);
const top = (p: Page, id: string) => p.evaluate((i) =>
  document.getElementById(i)!.getBoundingClientRect().top, id);

describe("full form on a desktop", () => {
  it("pins, slides sideways, and runs the marquee", async () => {
    const { c, p, errors } = await open("/scroll.en.html");
    expect(await form(p)).toBe("full");
    expect(await p.locator("#pin").evaluate((e) =>
      e.getBoundingClientRect().height)).toBeGreaterThan(1500);
    await p.evaluate(() => scrollTo(0, 900));
    await p.waitForFunction(() =>
      Number(document.getElementById("pin")!.style
        .getPropertyValue("--pin")) > 0.2);
    expect(await top(p, "pin-in")).toBeCloseTo(0, 0);
    expect(await p.locator("#marquee").evaluate((e) =>
      e.getAnimations().length)).toBe(1);
    expect(await p.locator("#marquee [aria-hidden=true]").count())
      .toBeGreaterThan(2);
    expect(errors).toEqual([]);
    await c.close();
  });

  it("scrubs the sequence and splits the kinetic line by word", async () => {
    const { c, p } = await open("/scroll.en.html");
    await p.locator("#seq").scrollIntoViewIfNeeded();
    await p.evaluate(() => scrollTo(0, document.getElementById("seq")!
      .offsetTop + 400));
    await p.waitForFunction(() => (window as never as { __scroll: {
      seq: { loaded(): number } } }).__scroll.seq.loaded() > 2);
    expect(await p.locator("#kinetic .split-word").count())
      .toBeGreaterThan(2);
    expect(await p.locator("#kinetic .split-char").count()).toBe(0);
    await c.close();
  });
});

describe("reduced motion", () => {
  it("shows final states: no pin, no animation, final numbers", async () => {
    const { c, p } = await open("/scroll.en.html",
      { reducedMotion: "reduce" });
    expect(await form(p)).toBe("still");
    expect(await p.locator("#marquee").evaluate((e) =>
      e.getAnimations().length)).toBe(0);
    expect(await p.locator("[data-count]").first().textContent())
      .toBe("1,250");
    expect(await p.locator("#pin-in").evaluate((e) =>
      getComputedStyle(e).position)).toBe("static");
    expect(await p.locator(".clip").first().evaluate((e) =>
      (e as HTMLElement).style.clipPath)).toBe("");
    await c.close();
  });
});

describe("phone", () => {
  it("uses a native swipe row instead of a pinned slide", async () => {
    const { c, p, errors } = await open("/scroll.en.html", {
      viewport: { width: 390, height: 780 }, hasTouch: true,
      isMobile: true, deviceScaleFactor: 3 });
    expect(await form(p)).toBe("phone");
    expect(await p.locator(".hs-view").evaluate((e) =>
      getComputedStyle(e).overflowX)).toBe("auto");
    expect(await p.locator("#hs").evaluate((e) =>
      (e as HTMLElement).style.blockSize)).toBe("");
    expect(errors).toEqual([]);
    await c.close();
  });
});

describe("no WebGL", () => {
  it("runs the same blocks, since none needs WebGL", async () => {
    const { c, p, errors } = await open("/scroll.en.html", {}, NO_WEBGL);
    expect(await form(p)).toBe("full");
    expect(await p.locator("#marquee").evaluate((e) =>
      e.getAnimations().length)).toBe(1);
    expect(errors).toEqual([]);
    await c.close();
  });
});

describe("right to left", () => {
  it("mirrors the sideways slide and keeps Arabic words whole", async () => {
    const { c, p, errors } = await open("/scroll.ar.html");
    const x0 = await p.locator(".panel").first().evaluate((e) =>
      e.getBoundingClientRect().right);
    expect(x0).toBeGreaterThan(1000);
    await p.evaluate(() => scrollTo(0, document.getElementById("hs")!
      .offsetTop + 600));
    await p.waitForFunction(() => /translate3d\(\d/.test(
      document.getElementById("track")!.style.transform));
    expect(await p.locator("#kinetic .split-char").count()).toBe(0);
    expect(await p.locator("#kinetic").evaluate((e) =>
      (e as HTMLElement).style.letterSpacing)).toBe("0px");
    const tr = await p.locator("#marquee").evaluate((e) =>
      JSON.stringify((e.getAnimations()[0]!.effect as KeyframeEffect)
        .getKeyframes()));
    expect(tr).toMatch(/translateX\(\d+px\)/);
    expect(errors).toEqual([]);
    await c.close();
  });
});

describe("clip reveal on scroll", () => {
  for (const lang of ["en", "ar"]) {
    it(`reveals clipped boxes once scrolled into view (${lang})`,
      async () => {
        const { c, p, errors } = await open(`/scroll.${lang}.html`);
        const clip = p.locator(".clip").first();
        expect(await clip.evaluate((e) =>
          (e as HTMLElement).style.clipPath)).not.toBe("");
        await clip.scrollIntoViewIfNeeded();
        await p.waitForFunction(() => (document.querySelector(".clip") as
          HTMLElement).style.clipPath === "", undefined, { timeout: 3000 });
        expect(errors).toEqual([]);
        await c.close();
      });
  }
});
