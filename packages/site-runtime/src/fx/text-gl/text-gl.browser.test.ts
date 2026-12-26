import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { afterAll, beforeAll, beforeEach, describe, expect, it }
  from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "../../../tests/serve";

const HERE = dirname(fileURLToPath(import.meta.url));
const FONTS = join(HERE, "../../../../brand-kit/fonts");
const INTER = readFileSync(join(FONTS, "Inter-Bold.otf"));
const ARAB = readFileSync(join(FONTS, "NotoSansArabic-Bold.ttf"));
const EN = "Dubai Marina Residences";
const AR = "مرحبا بكم في دبي";

let browser: Browser, page: Page, js = "";

const PAGE = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:I;src:url(/i.otf)}
@font-face{font-family:A;src:url(/a.ttf)}
body{margin:0;background:#fff}
#en{margin:0;font:700 56px/72px I;color:#000;width:900px;padding:10px 20px}
#ar{margin:0;font:700 56px/90px A;color:#000;width:900px;padding:10px 20px}
</style><h1 id="en">${EN}</h1><h1 id="ar" dir="rtl">${AR}</h1>`;

const ENV = { reducedMotion: false, coarsePointer: false, saveData: false,
  webgl: true, lowMemory: false, width: 1440, dpr: 1 };

beforeAll(async () => {
  js = (await build({ entryPoints: [join(HERE, "index.ts")], bundle: true,
    format: "iife", globalName: "TG", write: false, target: "es2022",
    platform: "browser", logLevel: "error" })).outputFiles[0]!.text;
  browser = await launch();
  page = await browser.newPage({ viewport: { width: 1000, height: 400 } });
  await page.route("**/i.otf", (r) => r.fulfill({ body: INTER,
    contentType: "font/otf" }));
  await page.route("**/a.ttf", (r) => r.fulfill({ body: ARAB,
    contentType: "font/ttf" }));
  await page.route("**/", (r) => r.fulfill({ body: PAGE,
    contentType: "text/html" }));
}, 120000);
// a fresh page each time: after slow frames the governor draws every
// effect at a smaller scale for as long as its page lives (rule 5ai)
beforeEach(async () => {
  await page.goto("http://x.test/");
  await page.addScriptTag({ content: js });
  await page.evaluate(() => document.fonts.ready);
});
afterAll(async () => { await browser.close(); });

const inkBox = (d: Uint8ClampedArray, w: number, h: number,
  test: (i: number) => boolean) => {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (test((y * w + x) * 4)) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x);
      y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  }
  return { x0, y0, x1, y1 };
};

// Ink of the raster against ink of the real DOM text, same element.
async function compare(id: string) {
  const shot = await page.locator("#" + id).screenshot();
  const dom = await page.evaluate(async (b64) => {
    const img = new Image(); img.src = "data:image/png;base64," + b64;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const x = c.getContext("2d")!; x.drawImage(img, 0, 0);
    return { w: img.width, h: img.height,
      d: Array.from(x.getImageData(0, 0, c.width, c.height).data) };
  }, shot.toString("base64"));
  const r = await page.evaluate((i) => {
    const el = document.getElementById(i)!;
    const rs = (window as never as { TG: typeof import("./index") }).TG
      .rasterise(el, { reducedMotion: false, coarsePointer: false,
        saveData: false, webgl: true, lowMemory: false, width: 1440,
        dpr: 1 });
    const x = rs.canvas.getContext("2d")!;
    return { w: rs.canvas.width, h: rs.canvas.height,
      d: Array.from(x.getImageData(0, 0, rs.canvas.width,
        rs.canvas.height).data), lines: rs.lines };
  }, id);
  const a = inkBox(Uint8ClampedArray.from(dom.d), dom.w, dom.h,
    (i) => dom.d[i]! < 128);
  const b = inkBox(Uint8ClampedArray.from(r.d), r.w, r.h,
    (i) => r.d[i + 3]! > 128);
  return { dom, r, a, b };
}

describe("canvas raster matches the DOM box", () => {
  for (const id of ["en", "ar"]) {
    it(`${id}: same size and the ink lands within 3 px`, async () => {
      const { dom, r, a, b } = await compare(id);
      expect([r.w, r.h]).toEqual([dom.w, dom.h]);
      expect(Math.abs(a.x0 - b.x0)).toBeLessThanOrEqual(3);
      expect(Math.abs(a.x1 - b.x1)).toBeLessThanOrEqual(3);
      expect(Math.abs(a.y0 - b.y0)).toBeLessThanOrEqual(3);
      expect(Math.abs(a.y1 - b.y1)).toBeLessThanOrEqual(3);
    });
  }
});

type Win = { TG: typeof import("./index"); __h?: unknown };

describe("text stays in the DOM", () => {
  for (const mode of ["warp", "ascii", "assemble"]) {
    it(`${mode}: words, tree and selection survive; restore on dispose`,
      async () => {
        const out = await page.evaluate(([m, env]) => {
          const el = document.getElementById("en")!;
          const before = el.textContent;
          const h = (window as never as Win).TG.mountTextGl(el,
            env as never, { mode: m as never })!;
          const c = h.canvas;
          const r = document.createRange(); r.selectNodeContents(el);
          const info = { mounted: !!h, before, text: el.textContent,
            hidden: c.getAttribute("aria-hidden"),
            inside: c.parentElement === el,
            clear: getComputedStyle(el).color,
            selection: r.toString().trim(),
            events: getComputedStyle(c).pointerEvents };
          h.dispose();
          return { ...info, after: getComputedStyle(el).color,
            gone: !el.contains(c) };
        }, [mode, ENV] as const);
        expect(out.mounted).toBe(true);
        expect(out.text).toBe(EN);
        expect(out.selection).toBe(EN);
        expect(out.hidden).toBe("true");
        expect(out.inside).toBe(true);
        expect(out.events).toBe("none");
        expect(out.clear).toBe("rgba(0, 0, 0, 0)");
        expect(out.after).toBe("rgb(0, 0, 0)");
        expect(out.gone).toBe(true);
        const tree = await page.locator("#en").ariaSnapshot();
        expect(tree).toContain(EN);
      });
  }
});

describe("falls back to plain text", () => {
  it("no WebGL flag, reduced motion: nothing mounted, text untouched",
    async () => {
      const out = await page.evaluate((env) => {
        const el = document.getElementById("en")!;
        const T = (window as never as Win).TG;
        const a = T.mountTextGl(el, { ...env as object, webgl: false } as
          never, { mode: "warp" });
        const b = T.mountTextGl(el, { ...env as object,
          reducedMotion: true } as never, { mode: "assemble" });
        return { a, b, canvases: el.querySelectorAll("canvas").length,
          colour: getComputedStyle(el).color };
      }, ENV);
      expect(out).toEqual({ a: null, b: null, canvases: 0,
        colour: "rgb(0, 0, 0)" });
    });
  it("a context that will not build leaves the text showing", async () => {
    const out = await page.evaluate((env) => {
      const el = document.getElementById("ar")!;
      const proto = HTMLCanvasElement.prototype, keep = proto.getContext;
      proto.getContext = function (this: HTMLCanvasElement, t: string,
        ...rest: never[]) {
        return t === "webgl" ? null : (keep as Function).call(this, t,
          ...rest);
      } as never;
      const h = (window as never as Win).TG.mountTextGl(el, env as never,
        { mode: "warp" });
      proto.getContext = keep;
      return { h, canvases: el.querySelectorAll("canvas").length,
        colour: getComputedStyle(el).color };
    }, ENV);
    expect(out).toEqual({ h: null, canvases: 0, colour: "rgb(0, 0, 0)" });
  });
});

describe("modes paint something", () => {
  it("warp bends under the pointer; Arabic ascii, swarm draw",
    async () => {
    const out = await page.evaluate(async ([env]) => {
      const T = (window as never as Win).TG;
      const el = document.getElementById("en")!;
      const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
      const ink = (c: HTMLCanvasElement) => {
        const t = document.createElement("canvas");
        t.width = c.width; t.height = c.height;
        const x = t.getContext("2d")!; x.drawImage(c, 0, 0);
        const d = x.getImageData(0, 0, t.width, t.height).data;
        let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]! > 0) n++;
        return n;
      };
      const w = T.mountTextGl(el, env as never, { mode: "warp" })!;
      await wait(200);
      const rest = ink(w.canvas);
      const b = el.getBoundingClientRect();
      el.dispatchEvent(new PointerEvent("pointermove", { bubbles: true,
        clientX: b.left + b.width / 2, clientY: b.top + b.height / 2 }));
      await wait(500);
      const bent = ink(w.canvas); w.dispose();
      const ar = document.getElementById("ar")!;
      const a = T.mountTextGl(ar, env as never, { mode: "ascii" })!;
      const s = T.mountTextGl(el, env as never, { mode: "assemble" })!;
      await wait(2500);
      const res = { rest, bent, ascii: ink(a.canvas), swarm: ink(s.canvas) };
      a.dispose(); s.dispose();
      return res;
    }, [ENV] as const);
    expect(out.rest).toBeGreaterThan(500);
    expect(out.bent).not.toBe(out.rest);
    expect(out.ascii).toBeGreaterThan(200);
    expect(out.swarm).toBeGreaterThan(500);
  });
});

describe("review: the text must come back when the picture cannot stay", () => {
  it("returns the plain text when the WebGL context is lost", async () => {
    const out = await page.evaluate(async (env) => {
      const el = document.getElementById("en")!;
      const h = (window as never as Win).TG.mountTextGl(el, env as never,
        { mode: "warp" })!;
      const gl = h.canvas.getContext("webgl") as WebGLRenderingContext;
      gl.getExtension("WEBGL_lose_context")!.loseContext();
      await new Promise((r) => setTimeout(r, 150));
      const out = { colour: getComputedStyle(el).color,
        gone: !el.contains(h.canvas) };
      h.dispose();
      return out;
    }, ENV);
    expect(out).toEqual({ colour: "rgb(0, 0, 0)", gone: true });
  });
  it("returns the plain text when the box changes size", async () => {
    const out = await page.evaluate(async (env) => {
      const el = document.getElementById("en")!;
      const h = (window as never as Win).TG.mountTextGl(el, env as never,
        { mode: "ascii" })!;
      await new Promise((r) => setTimeout(r, 100));
      const still = el.contains(h.canvas);
      el.style.width = "600px";
      await new Promise((r) => setTimeout(r, 200));
      const out = { still, colour: getComputedStyle(el).color,
        gone: !el.contains(h.canvas) };
      h.dispose(); el.style.width = "900px";
      return out;
    }, ENV);
    expect(out).toEqual({ still: true, colour: "rgb(0, 0, 0)", gone: true });
  });
  it("a second mount on a mounted line leaves the text visible", async () => {
    const out = await page.evaluate((env) => {
      const el = document.getElementById("en")!;
      const T = (window as never as Win).TG;
      const a = T.mountTextGl(el, env as never, { mode: "ascii" })!;
      const b = T.mountTextGl(el, env as never, { mode: "ascii" });
      a.dispose(); b?.dispose();
      return getComputedStyle(el).color;
    }, ENV);
    expect(out).toBe("rgb(0, 0, 0)");
  });
  it("a picture too big for the GPU leaves the text showing", async () => {
    const out = await page.evaluate((env) => {
      const probe = document.createElement("canvas")
        .getContext("webgl") as WebGLRenderingContext;
      const max = probe.getParameter(probe.MAX_TEXTURE_SIZE) as number;
      const el = document.createElement("h2");
      el.textContent = "Dubai";
      el.style.cssText = `font:700 40px I;margin:0;width:${max + 400}px;` +
        "color:#000";
      document.body.append(el);
      const h = (window as never as Win).TG.mountTextGl(el, env as never,
        { mode: "warp" });
      const out = { mounted: !!h, colour: getComputedStyle(el).color };
      h?.dispose(); el.remove();
      return out;
    }, ENV);
    expect(out).toEqual({ mounted: false, colour: "rgb(0, 0, 0)" });
  });
  it("a failed build frees the WebGL context it took", async () => {
    const out = await page.evaluate((env) => {
      const proto = HTMLCanvasElement.prototype, keep = proto.getContext;
      const made: WebGLRenderingContext[] = [];
      const tex = WebGLRenderingContext.prototype.texImage2D;
      proto.getContext = function (this: HTMLCanvasElement, t: string,
        ...rest: never[]) {
        const c = (keep as Function).call(this, t, ...rest);
        if (t === "webgl" && c) made.push(c);
        return c;
      } as never;
      WebGLRenderingContext.prototype.texImage2D = function () {
        throw new Error("no texture");
      } as never;
      const h = (window as never as Win).TG.mountTextGl(
        document.getElementById("en")!, env as never, { mode: "warp" });
      proto.getContext = keep;
      WebGLRenderingContext.prototype.texImage2D = tex;
      return { h, lost: made.map((g) => g.isContextLost()) };
    }, ENV);
    expect(out).toEqual({ h: null, lost: [true] });
  });
  it("a bordered line is drawn at its padding box, not its border box",
    async () => {
      const out = await page.evaluate((env) => {
        const el = document.createElement("h2");
        el.textContent = "Dubai Marina";
        el.style.cssText = "font:700 40px I;margin:0;width:500px;" +
          "border:14px solid #ccc;padding:6px 10px;color:#000";
        document.body.append(el);
        const h = (window as never as Win).TG.mountTextGl(el, env as never,
          { mode: "ascii" })!;
        const c = h.canvas, q = c.getBoundingClientRect();
        const out = { bitmapW: c.width, bitmapH: c.height,
          boxW: q.width, boxH: q.height };
        h.dispose(); el.remove();
        return out;
      }, ENV);
      expect(out.bitmapW).toBe(Math.ceil(out.boxW));
      expect(out.bitmapH).toBe(Math.ceil(out.boxH));
    });
});
