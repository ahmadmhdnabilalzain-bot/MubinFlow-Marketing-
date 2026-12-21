// Review round (cap-batch3): faults found in the first build.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { DUNE_SCENE, EMBED_TARGETS, RUNTIME_SOURCE, embedTarget,
  type EmbedScene } from "../src/index";
import { chromiumFound, launch } from "../live/bundle";

const EVIL = "x --> <script>window.pwned=1</script> <!--";

describe("a scene name cannot break out of a comment", () => {
  it("never closes the comment early, in any target", () => {
    const s: EmbedScene = { ...DUNE_SCENE, name: EVIL };
    for (const t of EMBED_TARGETS) {
      for (const f of embedTarget(t, s).files) {
        expect(f.code, `${t} ${f.file}`).not.toContain("<script>window");
        const open = f.code.indexOf("<!--");
        if (open < 0) continue;
        const text = f.code.slice(open, f.code.indexOf("-->", open + 4));
        expect(text, `${t} ${f.file}`)
          .toMatch(/WebGL2 background|Webflow Embed/);
      }
    }
  });
  it("keeps an Arabic name readable in the comment", () => {
    const s: EmbedScene = { ...DUNE_SCENE, name: "موجة الكثبان" };
    const code = embedTarget("html", s).files[0]!.code;
    expect(code).toContain("موجة الكثبان");
  });
});

const has = chromiumFound();
let browser: Browser;
beforeAll(async () => { if (has) browser = await launch(); }, 60_000);
afterAll(async () => { await browser?.close(); });

describe.skipIf(!has)("the runtime in a browser (review)", () => {
  it("lets go of the GL context when the shader fails", async () => {
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    await page.setContent(`<div id="b" style="width:200px;height:100px">
      </div>`);
    const lost = await page.evaluate(async ([r, s]) => {
      const gls: WebGL2RenderingContext[] = [];
      const orig = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement, ...a: unknown[]) {
        const g = (orig as (...x: unknown[]) => unknown).apply(this, a);
        if (g) gls.push(g as WebGL2RenderingContext);
        return g;
      } as never;
      const f = new Function(`${r}; return mfEmbed;`)();
      f(document.getElementById("b"), s, { lazyLoad: false });
      await new Promise((x) => setTimeout(x, 300));
      return { n: gls.length, lost: gls.map((g) => g.isContextLost()),
        mode: document.getElementById("b")!.dataset["mfMode"] };
    }, [RUNTIME_SOURCE, { ...DUNE_SCENE, fs: "#version 300 es\nnot glsl" }]);
    expect(lost.mode).toBe("gradient");
    expect(lost.n).toBe(1);
    expect(lost.lost).toEqual([true]);
    await ctx.close();
  });
  it("ignores an out-of-range or non-numeric option, as the builder does",
    async () => {
      const ctx = await browser.newContext({ viewport: { width: 500,
        height: 400 } });
      const page = await ctx.newPage();
      await page.setContent(`<div id="b" style="position:relative;
        width:400px;height:200px"></div>`);
      const r = await page.evaluate(async ([src, s]) => {
        const f = new Function(`${src}; return mfEmbed;`)();
        const b = document.getElementById("b")!;
        f(b, s, { lazyLoad: false, scale: NaN, dpi: 1, fps: 0 });
        await new Promise((x) => setTimeout(x, 500));
        const c = b.querySelector("canvas")!;
        return { w: c.width, frames: +(b.dataset["mfFrames"] ?? 0) };
      }, [RUNTIME_SOURCE, DUNE_SCENE]);
      expect(r.w).toBe(400);
      expect(r.frames).toBeGreaterThan(3);
      await ctx.close();
    });
});
