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
<h1 id=ar lang=ar dir=rtl>إطلاق دبي مارينا</h1></body>`;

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

describe("split layers", () => {
  it("carry aria-hidden, copy whole words, revert cleanly", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      const before = el.innerHTML;
      const g = glyph.splitText(el) as { layers: HTMLElement[];
        revert: () => void };
      const out = { hidden: g.layers.map((l) => l.getAttribute("aria-hidden")),
        texts: g.layers.map((l) => l.textContent),
        ops: g.layers.map((l) => l.style.opacity),
        hues: g.layers.map((l) => getComputedStyle(l).color),
        own: getComputedStyle(el).color };
      g.revert();
      return { ...out, restored: el.innerHTML === before };
    });
    expect(r.hidden).toEqual(["true", "true"]);
    expect(r.texts).toEqual(["Dubai Marina launch", "Dubai Marina launch"]);
    expect(r.ops).toEqual(["0.5", "0.3"]);
    expect(r.hues).toEqual([r.own, r.own]);
    expect(r.restored).toBe(true);
  });
  it("plays a few times and stops, never for ever", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      const g = glyph.splitText(el, { times: 99 }) as { animations:
        Animation[]; revert: () => void };
      const it = g.animations.map((a) => a.effect!.getComputedTiming()
        .iterations);
      g.revert();
      return it;
    });
    expect(r).toEqual([3, 3]);
  });
  it("makes no layer under reduced motion", async () => {
    const n = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      const g = glyph.splitText(el, { reducedMotion: true }) as
        { layers: HTMLElement[] };
      return g.layers.length + el.children.length;
    });
    expect(n).toBe(0);
  });
  it("twice on one line keeps one copy of the words", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      const a = glyph.splitText(el) as { layers: HTMLElement[];
        revert: () => void };
      const b = glyph.splitText(el) as { layers: HTMLElement[];
        revert: () => void };
      const t = [...a.layers, ...b.layers].map((l) => l.textContent);
      a.revert(); b.revert();
      return { t, left: el.children.length, text: el.textContent };
    });
    expect(new Set(r.t)).toEqual(new Set(["Dubai Marina launch"]));
    expect(r.left).toBe(0);
    expect(r.text).toBe("Dubai Marina launch");
  });
});

describe("outline then fill", () => {
  it("starts as a hairline outline with no SVG and no gradient", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      const was = el.getAttribute("style");
      const d = glyph.outlineFill(el, { seconds: 5 }) as { revert:
        () => void };
      const cs = getComputedStyle(el);
      const out = { stroke: cs.webkitTextStrokeWidth,
        colour: cs.color, svg: el.querySelectorAll("svg,path").length,
        img: cs.backgroundImage };
      d.revert();
      return { ...out, same: el.getAttribute("style") === was };
    });
    expect(r.stroke).toBe("1px");
    expect(r.colour).toBe("rgba(0, 0, 0, 0)");
    expect(r.svg).toBe(0);
    expect(r.img).toBe("none");
    expect(r.same).toBe(true);
  });
  it("wipes on, then fills, then reverts", async () => {
    const r = await page.evaluate(async () => {
      const el = document.getElementById("en")!;
      const real = getComputedStyle(el).color;
      const d = glyph.outlineFill(el, { seconds: 0.1, fillSeconds: 0.1 }) as
        { finished: Promise<void>; revert: () => void };
      await d.finished;
      const out = { clip: getComputedStyle(el).clipPath,
        colour: getComputedStyle(el).color, real };
      d.revert();
      return out;
    });
    expect(r.colour).toBe(r.real);
    expect(r.clip).toMatch(/^inset\(0px 0(%|px) 0px 0px\)$/);
  });
  it("wipes from the end edge in a right-to-left line", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      el.dir = "rtl";
      const d = glyph.outlineFill(el, { seconds: 5 }) as { animations:
        Animation[]; revert: () => void };
      const k = (d.animations[0]!.effect as KeyframeEffect).getKeyframes();
      d.revert(); el.removeAttribute("dir");
      return String(k[0]!.clipPath);
    });
    expect(r).toBe("inset(0px 0px 0px 100%)");
  });
  it("lands filled under reduced motion", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("en")!;
      const d = glyph.outlineFill(el, { reducedMotion: true }) as
        { animations: Animation[] };
      return { n: d.animations.length, style: el.getAttribute("style") };
    });
    expect(r.n).toBe(0);
    expect(r.style).toBeFalsy();
  });
  it("reverting mid-run raises no unhandled rejection", async () => {
    const r = await page.evaluate(async () => {
      const bad: string[] = [];
      const on = (e: PromiseRejectionEvent): void => {
        bad.push(String(e.reason)); e.preventDefault();
      };
      window.addEventListener("unhandledrejection", on);
      const d = glyph.outlineFill(document.getElementById("en")!,
        { seconds: 5 }) as { revert: () => void };
      d.revert();
      await new Promise((x) => setTimeout(x, 50));
      window.removeEventListener("unhandledrejection", on);
      return bad;
    });
    expect(r).toEqual([]);
  });
  it("has a spring easing that settles at one", () => {
    const e = springEasing();
    const v = e.slice(7, -1).split(", ").map(Number);
    expect(v[0]).toBe(0);
    expect(Math.abs(v.at(-1)! - 1)).toBeLessThan(0.02);
  });
});

describe("Arabic", () => {
  it("takes the plain fill only, never splitting", () => {
    const ar = "إطلاق دبي مارينا";
    expect(glyphPlan(ar, "split")).toMatch(/Arabic takes the plain fill/);
    expect(glyphPlan(ar, "outline-fill")).toMatch(/plain fill/);
    expect(glyphPlan(ar, "fill")).toBe("ok");
    expect(glyphPlan("Dubai", "outline-fill")).toBe("ok");
  });
  it("leaves an Arabic line untouched", async () => {
    const r = await page.evaluate(() => {
      const el = document.getElementById("ar")!;
      const before = el.outerHTML;
      const a = glyph.splitText(el) as { reason?: string };
      const b = glyph.outlineFill(el) as { reason?: string };
      return { a: a.reason ?? "", b: b.reason ?? "",
        same: el.outerHTML === before };
    });
    expect(r.a).toMatch(/joined letters/);
    expect(r.b).toMatch(/joined letters/);
    expect(r.same).toBe(true);
  });
});

import { planGlyph, type GlyphEffect } from "./plan";
import { springEasing } from "./outline-fill";
function glyphPlan(t: string, e: GlyphEffect): string {
  const p = planGlyph(t, e);
  return p.ok ? "ok" : p.reason;
}
