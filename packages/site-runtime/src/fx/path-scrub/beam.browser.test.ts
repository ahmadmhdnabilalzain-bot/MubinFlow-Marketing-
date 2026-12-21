import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "esbuild";
import { createServer, type Server } from "node:http";
import { readFileSync } from "node:fs";
import { chromium, type Browser, type Page } from "playwright-core";
import { findChromium } from "../../../../site-look/src/chromium";
import { beamProgress } from "./spec";

const HTML = "../../lab/cap-map/web-c/path-scrub/index.html";
let server: Server, base: string, browser: Browser, js = "";
beforeAll(async () => {
  const r = await build({ entryPoints: ["src/fx/path-scrub/page-entry.ts"],
    bundle: true, write: false, format: "esm", platform: "browser",
    logLevel: "error" });
  js = r.outputFiles[0]!.text;
  const page = readFileSync(HTML, "utf8");
  server = createServer((req, res) => {
    const isJs = req.url?.startsWith("/beam.js");
    res.writeHead(200, { "content-type": isJs ? "text/javascript"
      : "text/html" }).end(isJs ? js : page);
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  const exe = findChromium();
  browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}),
    args: ["--no-sandbox"] });
});
afterAll(async () => { await browser.close(); server.close(); });

interface Opts { q?: string; reduce?: boolean; w?: number; noNative?: boolean }
async function open(o: Opts = {}) {
  const c = await browser.newContext({
    viewport: { width: o.w ?? 1440, height: 900 },
    reducedMotion: o.reduce ? "reduce" : "no-preference" });
  const p = await c.newPage();
  if (o.noNative) await p.addInitScript(() => {
    const s = CSS.supports.bind(CSS);
    CSS.supports = ((a: string, b?: string) =>
      /animation-timeline|animation-range/.test(a) ? false :
        b === undefined ? s(a) : s(a, b)) as typeof CSS.supports;
  });
  await p.goto(`${base}/?${o.q ?? ""}`);
  await p.waitForFunction(() => "__beam" in window);
  return { c, p };
}

// Share of the path drawn, read from the page, and the same share
// worked out by the rule from where the path sits.
const read = (p: Page) => p.evaluate(() => {
  const path = document.querySelector("path")!;
  const len = path.getTotalLength();
  const off = parseFloat(getComputedStyle(path).strokeDashoffset);
  const r = path.getBoundingClientRect();
  return { shown: 1 - off / len, top: r.top, height: r.height,
    view: innerHeight };
});
const scrollTo_ = async (p: Page, f: number) => {
  await p.evaluate((k) => {
    const r = document.querySelector("path")!.getBoundingClientRect();
    const total = r.height + innerHeight;
    scrollTo(0, scrollY + r.top - innerHeight + total * k);
  }, f);
  await p.waitForTimeout(300);
};
const FIVE = [0.1, 0.3, 0.5, 0.7, 0.9];
const mode = (p: Page) => p.evaluate(() =>
  (window as never as { __beam: { beam: { mode: string } } })
    .__beam.beam.mode);

for (const force of ["native", "motion"] as const) {
  describe(`${force} rung`, () => {
    it("draws the beam as the scroll fraction, at five scrolls", async () => {
      const { c, p } = await open({ q: `force=${force}` });
      expect(await mode(p)).toBe(force);
      for (const f of FIVE) {
        await scrollTo_(p, f);
        const m = await read(p);
        const want = beamProgress(m.top, m.height, m.view, [0, 0.8]);
        expect(m.shown).toBeCloseTo(want, 1);
      }
      await c.close();
    });
    it("carries the marker to the point the drawing has reached",
      async () => {
        const { c, p } = await open({ q: `force=${force}` });
        for (const f of [0.2, 0.5, 0.8]) {
          await scrollTo_(p, f);
          const d = await p.evaluate(() => {
            const path = document.querySelector("path")!;
            const dot = document.querySelector("circle")!
              .getBoundingClientRect();
            const len = path.getTotalLength();
            const off = parseFloat(getComputedStyle(path).strokeDashoffset);
            const pt = path.getPointAtLength(len - off);
            const m = path.getScreenCTM()!;
            return Math.hypot(dot.x + dot.width / 2 - (m.a * pt.x + m.e),
              dot.y + dot.height / 2 - (m.d * pt.y + m.f));
          });
          expect(d).toBeLessThan(6);
        }
        await c.close();
      });
  });
}

describe("which rung runs", () => {
  it("uses CSS scroll timelines when the browser has them", async () => {
    const { c, p } = await open();
    expect(await mode(p)).toBe("native");
    const n = await p.evaluate(() => document.getAnimations().filter((a) =>
      (a.timeline as { constructor: { name: string } }).constructor.name ===
        "ViewTimeline").length);
    expect(n).toBe(2);
    await c.close();
  });
  it("falls back to scripted scroll tracking when it does not",
    async () => {
      const { c, p } = await open({ noNative: true });
      expect(await mode(p)).toBe("motion");
      expect(await p.evaluate(() => document.getAnimations().length)).toBe(0);
      await scrollTo_(p, 0.5);
      const m = await read(p);
      expect(m.shown).toBeGreaterThan(0.3);
      expect(m.shown).toBeLessThan(0.7);
      await c.close();
    });
});

describe("right to left", () => {
  const startX = (p: Page) => p.evaluate(() => {
    const path = document.querySelector("path")!;
    const m = path.getScreenCTM()!;
    return (m.a * path.getPointAtLength(0).x + m.e) / innerWidth;
  });
  it("mirrors the path origin to the right edge", async () => {
    const ltr = await open({ q: "dir=ltr" });
    const rtl = await open({ q: "dir=rtl" });
    expect(await startX(ltr.p)).toBeLessThan(0.4);
    expect(await startX(rtl.p)).toBeGreaterThan(0.6);
    await ltr.c.close(); await rtl.c.close();
  });
  it("starts at the first milestone dot in both directions", async () => {
    const rtl = await open({ q: "dir=rtl" });
    const gap = await rtl.p.evaluate(() => {
      const path = document.querySelector("path")!;
      const m = path.getScreenCTM()!;
      const s = path.getPointAtLength(0);
      const d = document.querySelector(".dot")!.getBoundingClientRect();
      return Math.abs(m.a * s.x + m.e - (d.x + d.width / 2));
    });
    expect(gap).toBeLessThan(2);
    await rtl.c.close();
  });
});

describe("narrow and still", () => {
  it("runs the same beam at phone width", async () => {
    const { c, p } = await open({ w: 375, q: "force=native" });
    await scrollTo_(p, 0.5);
    const m = await read(p);
    expect(m.shown).toBeCloseTo(beamProgress(m.top, m.height, m.view,
      [0, 0.8]), 1);
    await c.close();
  });
  it("shows the finished beam, unmoving, for reduced motion", async () => {
    const { c, p } = await open({ reduce: true });
    expect(await mode(p)).toBe("still");
    expect((await read(p)).shown).toBe(1);
    expect(await p.evaluate(() => document.getAnimations().length)).toBe(0);
    await scrollTo_(p, 0.1);
    expect((await read(p)).shown).toBe(1);
    await c.close();
  });
});
