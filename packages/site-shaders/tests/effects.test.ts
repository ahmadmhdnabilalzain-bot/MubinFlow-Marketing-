// The live effect library (LEDGER 4ng): each effect compiles, draws in
// the brand colours, has a demo page and a still fallback, exports as a
// light self-contained snippet, and the snippet stops, falls back and
// holds its frame budget as the package's rules say.
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { MARKETING_CARD_EFFECTS } from "../src/offered";
import { MARKETING_EFFECT_NAMES } from "../src/effects";
import { MARKETING_DEMOS, marketingAtlasFile, marketingDemoPage }
  from "../src/demo";
import { marketingExportEffect } from "../src/export";
import { chromiumPath, renderFrame } from "../src/render";

const demo = path.resolve(__dirname, "../demo");
const BRAND = ["#101820", "#ff2d2d", "#2dff5a", "#2d6bff", "#ffee2d"];
const SWAP = ["#101820", "#2d6bff", "#ffee2d", "#ff2d2d", "#2dff5a"];
/** Weight an exported effect may not pass (bytes of the snippet). */
const MAX_SNIPPET_BYTES = 40_000;
const has = chromiumPath() !== null;

const mean = (f: { rgba: number[] }, c: number) => {
  let s = 0, n = 0;
  for (let i = c; i < f.rgba.length; i += 4) { s += f.rgba[i]!; n++; }
  return s / n;
};
const variance = (f: { rgba: number[] }) => {
  const m = mean(f, 1);
  let s = 0, n = 0;
  for (let i = 1; i < f.rgba.length; i += 4) {
    s += (f.rgba[i]! - m) ** 2; n++;
  }
  return s / n;
};

describe("the library", () => {
  it("holds the seven effects of the brief and our five card effects",
    () => {
    expect([...MARKETING_EFFECT_NAMES].sort()).toEqual(["beams", "blob",
      "carousel", "chroma", "film", "gallery", "glass", "glow", "helix",
      "marquee", "orb", "sculpt", "star", "tilt", "tunnel", "wobble"]);
  });
  it("has a demo for every effect, in a spec of its own", () => {
    expect(MARKETING_DEMOS.map((d) => d.name).sort())
      .toEqual([...MARKETING_EFFECT_NAMES].sort());
  });
  it("shows the imagery lifted for the lost pairs (4ns): curated sets "
    + "and studio light, each file on disk, each page naming its own", () => {
    const want: Record<string, string> = { gallery: "atlas-cobalt.jpg",
      chroma: "atlas-cobalt.jpg", tunnel: "atlas-cobalt-plain.jpg",
      film: "atlas-iris.jpg", blob: "env-indigo.jpg" };
    for (const [name, file] of Object.entries(want)) {
      const spec = MARKETING_DEMOS.find((d) => d.name === name)!;
      expect(marketingAtlasFile(spec), name).toBe(file);
      expect(existsSync(path.join(demo, file)), file).toBe(true);
      expect(readFileSync(path.join(demo, `${name}.html`), "utf8"), name)
        .toContain(`"${file}"`);
    }
  });
  it("keeps the mixed atlas for the effects that already win", () => {
    for (const name of ["tilt", "marquee", "wobble", "carousel", "glass",
      "orb"]) {
      const spec = MARKETING_DEMOS.find((d) => d.name === name)!;
      expect(marketingAtlasFile(spec), name).toBe("atlas.jpg");
    }
  });
  for (const name of MARKETING_EFFECT_NAMES) {
    const spec = MARKETING_DEMOS.find((d) => d.name === name)!;
    it(`${name}: has a demo page, a measure page and a still on disk, `
      + "current with the source", () => {
      for (const f of [`${name}.html`, `${name}.measure.html`,
        `stills/${name}.jpg`]) {
        expect(existsSync(path.join(demo, f)), f).toBe(true);
      }
      expect(readFileSync(path.join(demo, `${name}.html`), "utf8"))
        .toBe(marketingDemoPage(spec, `stills/${name}.jpg`));
      expect(readFileSync(path.join(demo, `${name}.measure.html`), "utf8"))
        .toBe(marketingDemoPage(spec, `stills/${name}.jpg`,
          { budget: false }));
    });
    it(`${name}: exports as one light snippet with its still`, () => {
      const x = marketingExportEffect(name, spec.hexes,
        { poster: `stills/${name}.jpg` });
      expect(x.bytes).toBeLessThan(MAX_SNIPPET_BYTES);
      expect(x.html).toContain("gradient");
      expect(x.html).toContain(`stills/${name}.jpg`);
      expect(x.html).not.toMatch(/https?:\/\/(?!www\.w3)/);
      expect(x.html).not.toMatch(/gsap|three\.|<script src/i);
    });
  }
});

describe.skipIf(!has)("the shaders draw", () => {
  const frames = new Map<string, { rgba: number[] }>();
  for (const name of MARKETING_EFFECT_NAMES) {
    it(`${name}: draws a lit, varied picture, not a flat fill`, async () => {
      const f = await renderFrame(name, BRAND, { w: 96, h: 60 }, 2);
      expect(f).not.toBeNull();
      frames.set(name, f!);
      expect(variance(f!)).toBeGreaterThan(15);
    }, 120_000);
    it(`${name}: takes its colours from the brand`, async () => {
      const a = frames.get(name) ?? (await renderFrame(name, BRAND,
        { w: 96, h: 60 }, 2))!;
      const b = (await renderFrame(name, SWAP, { w: 96, h: 60 }, 2))!;
      let d = 0;
      for (let i = 0; i < a.rgba.length; i++) d += Math.abs(
        a.rgba[i]! - b.rgba[i]!);
      expect(d / a.rgba.length).toBeGreaterThan(4);
    }, 120_000);
    it(`${name}: moves with time`, async () => {
      // a card effect is only given out with pictures: move with them
      const view = MARKETING_CARD_EFFECTS.includes(name) ? { atlas:
        "data:image/jpeg;base64," + readFileSync(path.join(demo,
          "atlas.jpg")).toString("base64") } : {};
      const [a, b] = [(await renderFrame(name, BRAND, { w: 96, h: 60 }, 1,
        view))!, (await renderFrame(name, BRAND, { w: 96, h: 60 }, 4,
        view))!];
      let d = 0;
      for (let i = 0; i < a.rgba.length; i++) d += Math.abs(
        a.rgba[i]! - b.rgba[i]!);
      expect(d / a.rgba.length).toBeGreaterThan(1);
    }, 120_000);
  }
});

describe.skipIf(!has)("the exported snippet in a browser", () => {
  let browser: Browser;
  const html = (init: string, o: { budget?: boolean; force?: boolean } = {}
  ) => `<!doctype html><script>${init}</script><body style="margin:0">`
    + `<div style="width:360px;height:240px">`
    + marketingExportEffect("orb", BRAND, { budget: o.budget !== false,
      force: o.force === true }).html + "</div>";
  const open = async (init: string, o: { budget?: boolean;
    force?: boolean; reduced?: boolean } = {}) => {
    const ctx = await browser.newContext({ reducedMotion: o.reduced
      ? "reduce" : "no-preference" });
    const page = await ctx.newPage();
    await page.setContent(html(init, o));
    return { page, ctx };
  };
  beforeAll(async () => {
    const { chromium } = await import("playwright-core");
    browser = await chromium.launch({ executablePath: chromiumPath()!,
      args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader"] });
  });
  // a busy machine draws its last frames before the browser can go
  afterAll(async () => { await browser?.close(); }, 60_000);
  const state = (p: import("playwright-core").Page) => p.evaluate(() => {
    const e = document.querySelector(".mf-fx") as HTMLElement;
    return { fx: e.getAttribute("data-fx"), why: e.getAttribute(
      "data-why"), canvas: !!e.querySelector("canvas"),
    frames: (e as unknown as { __frames?: number }).__frames ?? 0 };
  });

  it("runs live and draws frames when nothing argues against it",
    async () => {
      const { page, ctx } = await open("", { force: true });
      await page.waitForTimeout(2500);
      const s = await state(page);
      expect(s).toMatchObject({ fx: "live", canvas: true });
      expect(s.frames).toBeGreaterThan(2);
      await ctx.close();
    }, 60_000);
  it("pauses in a hidden tab and resumes when it shows again", async () => {
    const { page, ctx } = await open("", { force: true });
    await page.waitForTimeout(1200);
    const hide = (on: boolean) => page.evaluate((h) => {
      Object.defineProperty(document, "hidden", { value: h,
        configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    }, on);
    await hide(true);
    await page.waitForTimeout(300);
    const a = (await state(page)).frames;
    await page.waitForTimeout(1200);
    expect((await state(page)).frames).toBe(a);
    await hide(false);
    await page.waitForTimeout(1500);
    expect((await state(page)).frames).toBeGreaterThan(a);
    await ctx.close();
  }, 60_000);
  it("shows the still, with no canvas, for reduced motion", async () => {
    const { page, ctx } = await open("", { reduced: true, force: true });
    await page.waitForTimeout(500);
    expect(await state(page)).toMatchObject({ fx: "still",
      why: "reduced-motion", canvas: false, frames: 0 });
    await ctx.close();
  }, 60_000);
  it("stops when reduced motion is asked for while it runs", async () => {
    const { page, ctx } = await open("", { force: true });
    await page.waitForTimeout(800);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(500);
    expect(await state(page)).toMatchObject({ fx: "still",
      why: "reduced-motion", canvas: false });
    await ctx.close();
  }, 60_000);
  it("shows the still without WebGL", async () => {
    const { page, ctx } = await open(
      "HTMLCanvasElement.prototype.getContext=function(){return null};",
      { force: true });
    expect(await state(page)).toMatchObject({ fx: "still",
      why: "no-webgl" });
    await ctx.close();
  }, 60_000);
  it("shows the still on a low-power hint", async () => {
    const { page, ctx } = await open(
      "Object.defineProperty(navigator,'deviceMemory',{value:1});");
    expect(await state(page)).toMatchObject({ fx: "still",
      why: "low-power" });
    await ctx.close();
  }, 60_000);
  it("shows the still when the shader will not compile", async () => {
    const { page, ctx } = await open(
      "const g=WebGLRenderingContext.prototype;"
      + "g.getShaderParameter=function(){return false};",
      { force: true });
    expect(await state(page)).toMatchObject({ fx: "still",
      why: "shader-failed" });
    await ctx.close();
  }, 60_000);
  it("goes back to the still when frames stay over budget", async () => {
    const slow = "let t=0;window.requestAnimationFrame=function(f){"
      + "return setTimeout(function(){f(t+=60)},0)};";
    const { page, ctx } = await open(slow, { force: true });
    // the runtime gives up after four full windows of slow frames: wait
    // for that, however long this machine takes to draw them
    await page.waitForFunction(() => document.querySelector(".mf-fx")
      ?.getAttribute("data-fx") === "still", null, { timeout: 45_000 });
    expect(await state(page)).toMatchObject({ fx: "still",
      why: "over-budget", canvas: false });
    await ctx.close();
  }, 60_000);
  it("keeps drawing over budget when the budget is off (measuring)",
    async () => {
      const slow = "let t=0;window.requestAnimationFrame=function(f){"
        + "return setTimeout(function(){f(t+=60)},5)};";
      const { page, ctx } = await open(slow, { force: true,
        budget: false });
      await page.waitForTimeout(2500);
      expect(await state(page)).toMatchObject({ fx: "live" });
      await ctx.close();
    }, 60_000);
});
