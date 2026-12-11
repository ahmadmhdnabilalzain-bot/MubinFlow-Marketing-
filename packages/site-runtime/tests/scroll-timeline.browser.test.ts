import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { build } from "esbuild";
import { createServer, type Server } from "node:http";
import { chromium, type Browser } from "playwright-core";
import { findChromium } from "../../site-look/src/chromium";

const PAGE = `<!doctype html><meta charset=utf-8><body style="margin:0">
<div style="height:150vh"></div>
<div id=card style="height:200px">card</div>
<div style="height:100vh"></div>
<section id=sec><div id=inner><p id=b1>beat</p></div></section>
<div style="height:100vh"></div>
<script type=module src=/e.js></script>`;

let server: Server, base: string, browser: Browser, js = "";
beforeAll(async () => {
  const r = await build({ entryPoints: ["tests/scroll-timeline-entry.ts"],
    bundle: true, write: false, format: "esm", platform: "browser",
    logLevel: "error" });
  js = r.outputFiles[0]!.text;
  server = createServer((req, res) => {
    const js_ = req.url?.startsWith("/e.js");
    res.writeHead(200, { "content-type": js_ ? "text/javascript"
      : "text/html" }).end(js_ ? js : PAGE);
  });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  base = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  const exe = findChromium();
  browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}),
    args: ["--no-sandbox"] });
});
afterAll(async () => { await browser.close(); server.close(); });

async function open(q: string, reduce = false) {
  const c = await browser.newContext({ viewport: { width: 1280,
    height: 800 }, reducedMotion: reduce ? "reduce" : "no-preference" });
  const p = await c.newPage();
  await p.goto(`${base}/?${q}`);
  await p.waitForFunction(() => "__tl" in window);
  return { c, p };
}
const pin = (p: import("playwright-core").Page) => p.evaluate(() =>
  Number(getComputedStyle(document.getElementById("sec")!)
    .getPropertyValue("--pin")));
const op = (p: import("playwright-core").Page, id: string) =>
  p.evaluate((i) => Number(getComputedStyle(document.getElementById(i)!)
    .opacity), id);
const go = (p: import("playwright-core").Page, id: string, f: number) =>
  p.evaluate(([i, k]) => {
    const s = document.getElementById(i as string)!;
    const top = s.getBoundingClientRect().top + scrollY;
    scrollTo(0, top + (s.offsetHeight - innerHeight) * (k as number));
  }, [id, f]);

for (const force of ["native", "motion"] as const) {
  describe(`${force} rung`, () => {
    it("reports its mode and runs the story with sticky pin", async () => {
      const { c, p } = await open(`force=${force}`);
      expect(await p.evaluate(() => (window as never as { __tl: {
        story: { mode: string } } }).__tl.story.mode)).toBe(force);
      await go(p, "sec", 0);
      await p.waitForTimeout(150);
      expect(await pin(p)).toBeLessThan(0.05);
      expect(await op(p, "b1")).toBe(0);
      await go(p, "sec", 0.5);
      await p.waitForTimeout(250);
      expect(await pin(p)).toBeGreaterThan(0.4);
      expect(await pin(p)).toBeLessThan(0.6);
      expect(await op(p, "b1")).toBe(1);
      const t = await p.locator("#inner").evaluate((e) =>
        e.getBoundingClientRect().top);
      expect(t).toBeCloseTo(0, 0);
      await c.close();
    });
    it("scrubs a card as it crosses the viewport", async () => {
      const { c, p } = await open(`force=${force}`);
      await p.evaluate(() => scrollTo(0, 0));
      await p.waitForTimeout(150);
      expect(await op(p, "card")).toBeLessThan(0.1);
      await p.evaluate(() => scrollTo(0, document.getElementById("card")!
        .offsetTop - 300));
      await p.waitForTimeout(250);
      expect(await op(p, "card")).toBe(1);
      await c.close();
    });
  });
}

describe("native rung uses no scroll script", () => {
  it("animates through the document timeline", async () => {
    const { c, p } = await open("force=native");
    const n = await p.locator("#card").evaluate((e) => e.getAnimations()
      .filter((a) => (a.timeline as { constructor: { name: string } })
        .constructor.name === "ViewTimeline").length);
    expect(n).toBe(1);
    await c.close();
  });
});

describe("reduced motion", () => {
  it("shows the final state, unpinned", async () => {
    const { c, p } = await open("", true);
    expect(await p.evaluate(() => (window as never as { __tl: {
      story: { mode: string } } }).__tl.story.mode)).toBe("still");
    expect(await op(p, "b1")).toBe(1);
    expect(await op(p, "card")).toBe(1);
    expect(await pin(p)).toBe(1);
    expect(await p.locator("#sec").evaluate((e) =>
      e.getBoundingClientRect().height)).toBeLessThan(900);
    await c.close();
  });
});
