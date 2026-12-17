// The lifted effects (w-effects-lift): helix, sculpt, glow, star and the
// rebuilt film each export as a snippet that runs live, and that gives
// way to its still for reduced motion, a missing or failing WebGL and
// frames over budget, the same rules every effect of the library keeps.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { MARKETING_DEMOS } from "../src/demo";
import { marketingExportEffect } from "../src/export";
import { chromiumPath } from "../src/render";
import { MARKETING_EFFECT_NAMES, type MarketingEffectName }
  from "../src/effects";

const LIFTED: MarketingEffectName[] = ["helix", "sculpt", "glow", "star",
  "film"];
const has = chromiumPath() !== null;

describe("the lifted effects are in the library", () => {
  it("lists every lifted effect, each with a demo in its palette", () => {
    for (const name of LIFTED) {
      expect(MARKETING_EFFECT_NAMES, name).toContain(name);
      const spec = MARKETING_DEMOS.find((d) => d.name === name);
      expect(spec, name).toBeDefined();
      expect(spec!.hexes.length, name).toBeGreaterThanOrEqual(5);
    }
  });
  it("sets the lifted effects in client zero's ink and gold by default",
    () => {
      for (const name of ["sculpt", "glow", "star", "film", "helix"]) {
        const spec = MARKETING_DEMOS.find((d) => d.name === name)!;
        expect(spec.hexes.map((h) => h.toLowerCase()), name)
          .toContain("#f7c948");
        expect(spec.hexes.map((h) => h.toLowerCase()), name)
          .toContain("#10151c");
      }
    });
});

describe.skipIf(!has)("each lifted snippet in a browser", () => {
  let browser: Browser;
  const open = async (name: MarketingEffectName, init: string,
    o: { reduced?: boolean; budget?: boolean } = {}) => {
    const spec = MARKETING_DEMOS.find((d) => d.name === name)!;
    const ctx = await browser.newContext({ reducedMotion: o.reduced
      ? "reduce" : "no-preference" });
    const page = await ctx.newPage();
    const x = marketingExportEffect(name, spec.hexes, { force: true,
      budget: o.budget !== false });
    await page.setContent(`<!doctype html><script>${init}</script>`
      + `<body style="margin:0"><div style="width:360px;height:240px">`
      + `${x.html}</div>`);
    return { page, ctx };
  };
  const state = (p: Page) => p.evaluate(() => {
    const e = document.querySelector(".mf-fx") as HTMLElement;
    return { fx: e.getAttribute("data-fx"), why: e.getAttribute(
      "data-why"), canvas: !!e.querySelector("canvas"),
    frames: (e as unknown as { __frames?: number }).__frames ?? 0 };
  });
  beforeAll(async () => {
    const { chromium } = await import("playwright-core");
    browser = await chromium.launch({ executablePath: chromiumPath()!,
      args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader"] });
  });
  afterAll(async () => { await browser?.close(); });

  for (const name of LIFTED) {
    it(`${name}: runs live and draws frames`, async () => {
      const { page, ctx } = await open(name, "");
      await page.waitForTimeout(2500);
      const s = await state(page);
      expect(s).toMatchObject({ fx: "live", canvas: true });
      expect(s.frames).toBeGreaterThan(1);
      await ctx.close();
    }, 60_000);
    it(`${name}: shows its still for reduced motion`, async () => {
      const { page, ctx } = await open(name, "", { reduced: true });
      await page.waitForTimeout(500);
      expect(await state(page)).toMatchObject({ fx: "still",
        why: "reduced-motion", canvas: false, frames: 0 });
      await ctx.close();
    }, 60_000);
    it(`${name}: falls back without WebGL`, async () => {
      const { page, ctx } = await open(name,
        "HTMLCanvasElement.prototype.getContext=function(){return null};");
      expect(await state(page)).toMatchObject({ fx: "still",
        why: "no-webgl" });
      await ctx.close();
    }, 60_000);
    it(`${name}: falls back when the shader will not compile`, async () => {
      const { page, ctx } = await open(name,
        "const g=WebGLRenderingContext.prototype;"
        + "g.getShaderParameter=function(){return false};");
      expect(await state(page)).toMatchObject({ fx: "still",
        why: "shader-failed" });
      await ctx.close();
    }, 60_000);
    it(`${name}: goes back to the still when frames stay over budget`,
      async () => {
        const slow = "let t=0;window.requestAnimationFrame=function(f){"
          + "return setTimeout(function(){f(t+=60)},0)};";
        const { page, ctx } = await open(name, slow);
        // 30 slow frames per step, and the render scale steps down
        // first: a heavy shader needs a while to draw them
        await page.waitForFunction(() => document.querySelector(".mf-fx")
          ?.getAttribute("data-fx") === "still", undefined,
        { timeout: 50_000 });
        expect(await state(page)).toMatchObject({ fx: "still",
          why: "over-budget", canvas: false });
        await ctx.close();
      }, 80_000);
  }
});
