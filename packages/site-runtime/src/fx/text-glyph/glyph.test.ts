// Real Chromium: the layers, the path length and the Arabic rule are
// checked on live DOM, not on stubs.
import { createServer, type Server } from "node:http";
import { build } from "esbuild";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { launch } from "../../../tests/serve";

type G = typeof import("./index");
declare const glyph: G;
let server: Server, url = "", browser: Browser, page: Page;
let js = "";

const HTML = `<!doctype html><meta charset=utf-8><body>
<h1 id=en>Dubai Marina launch</h1>
<h1 id=ar lang=ar dir=rtl>إطلاق دبي مارينا</h1>
<svg width=400 height=400><path id=p fill=none
 d="M0 0 L300 0 L300 400"/><path id=z d="M5 5"/></svg></body>`;

beforeAll(async () => {
  const out = await build({ entryPoints: [new URL("./glyph-entry.ts",
    import.meta.url).pathname], bundle: true, write: false, format: "iife",
    target: "es2022", platform: "browser", logLevel: "error" });
  js = out.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const js_ = req.url === "/g.js";
    res.writeHead(200, { "content-type": js_ ? "text/javascript" :
      "text/html" });
    res.end(js_ ? js : HTML + "<script src=/g.js></script>");
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
  page = await browser.newPage();
  await page.goto(url);
});
afterAll(async () => { await browser?.close(); server?.close(); });

describe("glitch layers", () => {
  it("carry aria-hidden and revert cleanly", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      const before = el.innerHTML;
      const g = glyph.glitchText(el) as ReturnType<G["glitchText"]> & {
        layers: HTMLElement[]; revert: () => void };
      const hidden = g.layers.map((l) => l.getAttribute("aria-hidden"));
      const kids = el.children.length;
      g.revert();
      return { hidden, kids, restored: el.innerHTML === before };
    });
    expect(r.hidden).toEqual(["true", "true"]);
    expect(r.kids).toBe(2);
    expect(r.restored).toBe(true);
  });
  it("makes no layer under reduced motion", async () => {
    const n = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      const g = glyph.glitchText(el, { reducedMotion: true }) as
        { layers: HTMLElement[] };
      return g.layers.length + el.children.length;
    });
    expect(n).toBe(0);
  });
});

describe("draw-on", () => {
  it("takes its length from SVG getTotalLength", async () => {
    const r = await page.evaluate(() => {
      const p = document.getElementById("p") as unknown as
        SVGGeometryElement;
      const d = glyph.drawOn(p);
      const out = { len: d.length, total: p.getTotalLength(),
        dash: p.style.strokeDasharray, off: p.style.strokeDashoffset,
        fill: p.style.fill };
      d.revert();
      return out;
    });
    expect(r.len).toBe(700);
    expect(r.len).toBe(r.total);
    expect(r.dash).toBe("700");
    expect(r.off).toBe("700");
    expect(r.fill).toBe("transparent");
  });
  it("refuses a path with no length", async () => {
    const msg = await page.evaluate(() => {
      try {
        glyph.drawOn(document.getElementById("z") as unknown as
          SVGGeometryElement);
        return "ran";
      } catch (e) { return (e as Error).message; }
    });
    expect(msg).toContain("needs a path with a length");
  });
  it("draws, then fills, then reverts", async () => {
    const r = await page.evaluate(async () => {
      const p = document.getElementById("p") as unknown as
        SVGGeometryElement;
      const d = glyph.drawOn(p, { seconds: 0.1, fillSeconds: 0.1,
        fill: "rgb(10, 20, 30)" });
      await d.finished;
      const done = getComputedStyle(p);
      const out = { off: done.strokeDashoffset, fill: done.fill };
      d.revert();
      return out;
    });
    expect(r.off).toBe("0px");
    expect(r.fill).toBe("rgb(10, 20, 30)");
  });
  it("lands filled under reduced motion", async () => {
    const r = await page.evaluate(() => {
      const p = document.getElementById("p") as unknown as
        SVGGeometryElement;
      const d = glyph.drawOn(p, { reducedMotion: true, fill: "red" });
      const out = { n: d.animations.length, fill: p.style.fill };
      d.revert();
      return out;
    });
    expect(r).toEqual({ n: 0, fill: "red" });
  });
});

describe("Arabic", () => {
  it("allows sheen and fill only, never glyph splitting", () => {
    const ar = "إطلاق دبي مارينا";
    expect(glyphPlan(ar, "glitch")).toMatch(/Arabic takes sheen and fill/);
    expect(glyphPlan(ar, "draw-on")).toMatch(/Arabic takes sheen and fill/);
    expect(glyphPlan(ar, "sheen")).toBe("ok");
    expect(glyphPlan(ar, "fill")).toBe("ok");
    expect(glyphPlan("Dubai", "draw-on")).toBe("ok");
  });
  it("leaves an Arabic line untouched when glitch is asked", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("ar")!;
      const g = glyph.glitchText(el) as { reason?: string };
      return { reason: g.reason ?? "", kids: el.children.length };
    });
    expect(r.reason).toMatch(/joined letters/);
    expect(r.kids).toBe(0);
  });
  it("sheens an Arabic run as one whole, text unchanged", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("ar")!;
      const before = el.innerHTML;
      const s = glyph.sheenText(el, { base: "#222", light: "#fff",
        rtl: true, reducedMotion: true });
      const out = { clip: el.style.backgroundClip, kids: el.children.length,
        same: el.innerHTML === before };
      s.revert();
      return out;
    });
    expect(r).toEqual({ clip: "text", kids: 0, same: true });
  });
});

describe("sheen", () => {
  it("slides a band and reverts", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      const was = el.getAttribute("style");
      const s = glyph.sheenText(el, { base: "#111", light: "#fff" });
      const out = { running: s.animation?.playState,
        img: el.style.backgroundImage.includes("linear-gradient") };
      s.revert();
      return { ...out, same: el.getAttribute("style") === was };
    });
    expect(r.running).toBe("running");
    expect(r.img).toBe(true);
    expect(r.same).toBe(true);
  });
});

describe("review fixes", () => {
  it("glitch twice on one line keeps one copy of the words", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      const one = glyph.glitchText(el) as { layers: HTMLElement[];
        revert: () => void };
      const two = glyph.glitchText(el) as { layers: HTMLElement[];
        revert: () => void };
      const texts = [...one.layers, ...two.layers].map((l) => l.textContent);
      one.revert(); two.revert();
      return { texts, left: el.children.length, text: el.textContent };
    });
    expect(new Set(r.texts)).toEqual(new Set(["Dubai Marina launch"]));
    expect(r.left).toBe(0);
    expect(r.text).toBe("Dubai Marina launch");
  });
  it("reverting a draw-on mid-run raises no unhandled rejection", async () => {
    const r = await page.evaluate(async () => {
      const bad: string[] = [];
      const on = (e: PromiseRejectionEvent): void => {
        bad.push(String(e.reason)); e.preventDefault();
      };
      window.addEventListener("unhandledrejection", on);
      const p = document.getElementById("p") as unknown as
        SVGGeometryElement;
      const d = glyph.drawOn(p, { seconds: 5, fillSeconds: 5 });
      d.revert();
      await new Promise((x) => setTimeout(x, 50));
      window.removeEventListener("unhandledrejection", on);
      return bad;
    });
    expect(r).toEqual([]);
  });
});

import { planGlyph, type GlyphEffect } from "./plan";
function glyphPlan(t: string, e: GlyphEffect): string {
  const p = planGlyph(t, e);
  return p.ok ? "ok" : p.reason;
}
