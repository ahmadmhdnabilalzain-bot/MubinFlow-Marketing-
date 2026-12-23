// The runtime in headless Chromium (software WebGL2): lazy load,
// scale, dpi, fps, reduced motion, no WebGL, pause, and every
// component target mounted for real.
import { PAUSE_ICONS } from "../../site-shaders/src/pause-icon";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createRequire } from "node:module";
import type { Browser, BrowserContext, Page } from "playwright-core";
import { DUNE_SCENE, RUNTIME_SOURCE, embedTarget, type EmbedOptions }
  from "../src/index";
import { bundleComponent, chromiumFound, launch } from "../live/bundle";

const has = chromiumFound();
const VP = { viewport: { width: 500, height: 400 } };
let browser: Browser;
beforeAll(async () => { if (has) browser = await launch(); }, 60_000);
afterAll(async () => { await browser?.close(); });

const open = async (ctx: BrowserContext, body: string): Promise<Page> => {
  const page = await ctx.newPage();
  await page.setContent(`<body style="margin:0">${body}</body>`);
  return page;
};
const mount = (page: Page, o: Partial<EmbedOptions>, id = "b") =>
  page.evaluate(([r, s, p, i]) => {
    const f = new Function(`${r}; return mfEmbed;`)();
    (window as unknown as { stop: () => void }).stop = f(
      document.getElementById(i as string), s, p);
  }, [RUNTIME_SOURCE, DUNE_SCENE, o, id] as const);
const BOX = (h = 200, top = 0) => `<div style="height:${top}px"></div>
<div id="b" style="position:relative;width:400px;height:${h}px"></div>
<div style="height:3000px"></div>`;
const info = (page: Page) => page.evaluate(() => {
  const b = document.getElementById("b")!, c = b.querySelector("canvas");
  return { mode: b.dataset["mfMode"], frames: +(b.dataset["mfFrames"] ?? 0),
    w: c?.width ?? 0, h: c?.height ?? 0, canvas: !!c };
});

describe.skipIf(!has)("the runtime in a browser", () => {
  it("draws live and counts frames", async () => {
    const ctx = await browser.newContext(VP);
    const page = await open(ctx, BOX());
    await mount(page, { lazyLoad: false });
    await page.waitForTimeout(500);
    const i = await info(page);
    expect(i.mode).toBe("shader");
    expect(i.frames).toBeGreaterThan(3);
    await ctx.close();
  });
  it("lazy load: nothing is built until the box scrolls in", async () => {
    const ctx = await browser.newContext(VP);
    const page = await open(ctx, BOX(200, 1500));
    await mount(page, { lazyLoad: true });
    await page.waitForTimeout(300);
    expect(await info(page)).toMatchObject({ mode: "waiting", canvas: false });
    await page.evaluate(() => window.scrollTo(0, 1400));
    await page.waitForTimeout(500);
    const i = await info(page);
    expect(i.mode).toBe("shader");
    expect(i.canvas).toBe(true);
    await ctx.close();
  });
  it("lazyLoad off builds at once, even off screen", async () => {
    const ctx = await browser.newContext(VP);
    const page = await open(ctx, BOX(200, 1500));
    await mount(page, { lazyLoad: false });
    await page.waitForTimeout(300);
    const i = await info(page);
    expect(i.canvas).toBe(true);
    expect(i.frames).toBe(0);
    await ctx.close();
  });
  it("scale sizes the canvas against its box", async () => {
    const ctx = await browser.newContext(VP);
    const full = await open(ctx, BOX());
    await mount(full, { lazyLoad: false, scale: 1, dpi: 1 });
    await full.waitForTimeout(300);
    const half = await open(ctx, BOX());
    await mount(half, { lazyLoad: false, scale: 0.5, dpi: 1 });
    await half.waitForTimeout(300);
    expect(await info(full)).toMatchObject({ w: 400, h: 200 });
    expect(await info(half)).toMatchObject({ w: 200, h: 100 });
    await ctx.close();
  });
  it("dpi caps the device pixel ratio", async () => {
    const ctx = await browser.newContext({ ...VP, deviceScaleFactor: 2 });
    const a = await open(ctx, BOX());
    await mount(a, { lazyLoad: false, dpi: 1 });
    const b = await open(ctx, BOX());
    await mount(b, { lazyLoad: false, dpi: 1.5 });
    const c = await open(ctx, BOX());
    await mount(c, { lazyLoad: false, dpi: 3 });
    for (const p of [a, b, c]) await p.waitForTimeout(300);
    expect((await info(a)).w).toBe(400);
    expect((await info(b)).w).toBe(600);
    expect((await info(c)).w).toBe(800);
    await ctx.close();
  });
  it("fps caps the frame rate", async () => {
    const ctx = await browser.newContext(VP);
    const slow = await open(ctx, BOX());
    await mount(slow, { lazyLoad: false, fps: 5 });
    const fast = await open(ctx, BOX());
    await mount(fast, { lazyLoad: false, fps: 60 });
    await slow.waitForTimeout(1000);
    await fast.waitForTimeout(1000);
    const s = (await info(slow)).frames, f = (await info(fast)).frames;
    expect(s).toBeGreaterThan(0);
    expect(s).toBeLessThanOrEqual(7);
    expect(f).toBeGreaterThan(s * 2);
    await ctx.close();
  });
  it("reduced motion keeps one still frame", async () => {
    const ctx = await browser.newContext({ ...VP, reducedMotion: "reduce" });
    const page = await open(ctx, BOX());
    await mount(page, { lazyLoad: false });
    await page.waitForTimeout(500);
    expect(await info(page)).toMatchObject({ mode: "still", frames: 1 });
    await ctx.close();
  });
  it("no WebGL2: the CSS fallback shows, silently in production", async () => {
    const ctx = await browser.newContext(VP);
    const page = await open(ctx, BOX());
    const warns: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "warning") warns.push(m.text());
    });
    await page.evaluate(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await mount(page, { lazyLoad: false, production: true });
    expect(await info(page)).toMatchObject({ mode: "gradient", canvas: false });
    expect(warns).toEqual([]);
    expect(await page.evaluate(() => document.getElementById("b")!.style
      .background)).toContain("linear-gradient");
    await ctx.close();
  });
  it("production off warns when the shader fails", async () => {
    const ctx = await browser.newContext(VP);
    const page = await open(ctx, BOX());
    const warns: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "warning") warns.push(m.text());
    });
    const bad = { ...DUNE_SCENE, fs: "#version 300 es\nnot glsl" };
    await page.evaluate(([r, s]) => {
      const f = new Function(`${r}; return mfEmbed;`)();
      f(document.getElementById("b"), s,
        { lazyLoad: false, production: false });
    }, [RUNTIME_SOURCE, bad] as const);
    expect((await info(page)).mode).toBe("gradient");
    expect(warns.join(" ")).toContain("mfEmbed: shader");
    await ctx.close();
  });
  it("pauses off screen and when stopped", async () => {
    const ctx = await browser.newContext(VP);
    const page = await open(ctx, BOX());
    await mount(page, { lazyLoad: false });
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo(0, 2000));
    await page.waitForTimeout(300);
    const a = (await info(page)).frames;
    await page.waitForTimeout(400);
    expect((await info(page)).frames).toBe(a);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    expect((await info(page)).frames).toBeGreaterThan(a);
    await page.evaluate(() => (window as unknown as {
      stop: () => void }).stop());
    expect(await info(page)).toMatchObject({ canvas: false });
    await ctx.close();
  });
});

describe.skipIf(!has)("each component target, mounted for real", () => {
  const targets = ["react", "next", "vue", "svelte", "framer"] as const;
  for (const t of targets) {
    it(`${t} draws a live canvas with the options it was given`, async () => {
      const js = await bundleComponent(t, DUNE_SCENE,
        { lazyLoad: false, scale: 0.5, dpi: 1, fps: 30 });
      const ctx = await browser.newContext(VP);
      const page = await ctx.newPage();
      await page.setContent(`<body style="margin:0"><div id="b"
        style="position:relative;width:400px;height:200px">
        <div id="app" style="width:400px;height:200px"></div></div></body>`);
      await page.addScriptTag({ content: js });
      await page.waitForFunction(() => document.querySelector(
        "#app [data-mf-frames]"));
      const r = await page.evaluate(() => {
        const a = document.getElementById("app")!;
        const box = a.querySelector("[data-mf-mode]") as HTMLElement;
        const c = a.querySelector("canvas")!;
        return { mode: box.dataset["mfMode"], w: c.width, h: c.height };
      });
      expect(r).toEqual({ mode: "shader", w: 200, h: 100 });
      if (t === "framer") {
        const keys = await page.evaluate(() => Object.keys(
          (globalThis as unknown as { __framer: Record<string, object> })
            .__framer["DuneWave"]!));
        expect(keys).toEqual(["scale", "dpi", "fps", "lazyLoad", "production"]);
      }
      await ctx.close();
    }, 60_000);
  }
  it("Next renders on the server without touching the browser", async () => {
    const { renderToString } = await import("react-dom/server");
    const { transform } = await import("esbuild");
    const src = embedTarget("next", DUNE_SCENE).files[0]!.code;
    const js = (await transform(src, { loader: "tsx", format: "cjs",
      jsx: "automatic" })).code;
    const m = { exports: {} as Record<string, unknown> };
    new Function("module", "exports", "require", js)(m, m.exports,
      createRequire(import.meta.url));
    const html = renderToString((await import("react")).createElement(
      m.exports["DuneWave"] as never, {}));
    expect(html).toContain("<div");
    expect(html).not.toContain("canvas");
  });
});


describe.skipIf(!has)("less motion asked for while the page is open", () => {
  it("stops drawing, and starts again when the wish is taken back",
    async () => {
      const ctx = await browser.newContext(VP);
      const page = await open(ctx, BOX());
      await mount(page, { lazyLoad: false });
      await page.waitForTimeout(400);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.waitForTimeout(200);
      const held = await info(page);
      expect(held.mode).toBe("still");
      await page.waitForTimeout(300);
      expect((await info(page)).frames).toBe(held.frames);
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.waitForTimeout(400);
      const again = await info(page);
      expect(again.mode).toBe("shader");
      expect(again.frames).toBeGreaterThan(held.frames);
      await ctx.close();
    });
  it("hides the canvas from screen readers", async () => {
    const ctx = await browser.newContext(VP);
    const page = await open(ctx, BOX());
    await mount(page, { lazyLoad: false });
    expect(await page.locator("#b canvas").getAttribute("aria-hidden"))
      .toBe("true");
    await ctx.close();
  });
});

describe.skipIf(!has)("a background can be stopped", () => {
  const frames = async (p: Page) => (await info(p)).frames;
  const started = async (reduced: boolean, lang: string) => {
    const ctx = await browser.newContext({ ...VP,
      reducedMotion: reduced ? "reduce" : "no-preference" });
    const page = await ctx.newPage();
    await page.setContent(`<html lang="${lang}"><body style="margin:0">`
      + `${BOX()}</body></html>`);
    await mount(page, { lazyLoad: false });
    await page.waitForTimeout(400);
    return { ctx, page };
  };
  const moving = async (p: Page) => {
    const a = await frames(p);
    await p.waitForTimeout(400);
    return await frames(p) > a;
  };
  it.each([["en", "Pause", "Play"], ["ar", "إيقاف مؤقت", "تشغيل"]])(
    "%s: a named 44px button stops and restarts it",
    async (lang, stop, go) => {
      const { ctx, page } = await started(false, lang);
      const b = page.getByRole("button", { name: stop });
      const box = (await b.boundingBox())!;
      expect([box.width, box.height]).toEqual([44, 44]);
      // the one drawn icon of the product, and no words on the page
      expect((await b.textContent())!.trim()).toBe("");
      expect(await b.locator("svg path").getAttribute("d"))
        .toBe(PAUSE_ICONS[0].match(/ d="([^"]+)"/)![1]);
      expect(await b.evaluate((e) => getComputedStyle(e).borderRadius))
        .toBe("50%");
      await b.focus();
      await page.keyboard.press("Enter");
      expect(await moving(page)).toBe(false);
      await page.getByRole("button", { name: go }).click();
      expect(await moving(page)).toBe(true);
      await ctx.close();
    });
  it("starts stopped with less motion, and plays if asked", async () => {
    const { ctx, page } = await started(true, "en");
    expect(await moving(page)).toBe(false);
    await page.getByRole("button", { name: "Play" }).click();
    expect(await moving(page)).toBe(true);
    await ctx.close();
  });
  it("stop() takes the button away", async () => {
    const { ctx, page } = await started(false, "en");
    await page.evaluate(() => (window as unknown as { stop: () => void })
      .stop());
    expect(await page.locator("button").count()).toBe(0);
    await ctx.close();
  });
});
