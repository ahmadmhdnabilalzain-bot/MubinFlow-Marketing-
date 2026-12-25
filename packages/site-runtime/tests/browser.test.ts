import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser } from "playwright-core";
import { NO_WEBGL, launch, serve, type Site } from "./serve";

let site: Site, browser: Browser;
beforeAll(async () => { site = await serve(); browser = await launch(); });
afterAll(async () => { await browser.close(); site.close(); });

const tier = (p: import("playwright-core").Page) =>
  p.locator("#h3d").getAttribute("data-tier");

async function open(path: string, ctx: Parameters<Browser["newContext"]>[0]
  = {}, init?: string) {
  const c = await browser.newContext(ctx);
  if (init) await c.addInitScript(init);
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(site.url + path);
  return { c, p, errors };
}

describe("full motion on a desktop", () => {
  it("shows a poster, then the scene, and draws frames", async () => {
    const { c, p, errors } = await open("/index.en.html");
    expect(await tier(p)).toBe("scene");
    await p.waitForSelector("#h3d[data-ready=true]", { timeout: 15000 });
    await p.waitForFunction(() =>
      (window as never as { __site: { hero: { frames(): number } } })
        .__site.hero.frames() > 3);
    expect(await p.locator("#h3d img").count()).toBe(1);
    // the browser's own scrolling: a jump lands at once
    expect(await p.evaluate(() => {
      scrollTo({ top: 300, behavior: "instant" });
      return scrollY;
    })).toBe(300);
    expect(await p.locator("html").getAttribute("data-smooth")).toBeNull();
    expect(errors).toEqual([]);
    await c.close();
  });

  it("splits Latin headline into letters and keeps the text", async () => {
    const { c, p } = await open("/index.en.html");
    const h = p.locator("#h1");
    expect(await h.getAttribute("aria-label")).toContain("calm site");
    expect(await p.locator("#h1 .split-char").count()).toBeGreaterThan(20);
    await c.close();
  });
});

describe("reduced motion", () => {
  it("is still: poster, no canvas, no smooth scroll, all visible", async () => {
    const { c, p } = await open("/index.en.html",
      { reducedMotion: "reduce" });
    expect(await tier(p)).toBe("poster");
    expect(await p.locator("#h3d canvas").count()).toBe(0);
    expect(await p.locator("html").getAttribute("data-smooth")).toBeNull();
    expect(await p.locator("html.js-reveal").count()).toBe(0);
    const op = await p.locator("[data-reveal]").first()
      .evaluate((e) => getComputedStyle(e).opacity);
    expect(op).toBe("1");
    await c.close();
  });

  it("never fetches the model", async () => {
    const before = site.hits.filter((h) => h === "/hero.glb").length;
    const { c, p } = await open("/index.en.html",
      { reducedMotion: "reduce" });
    await p.waitForTimeout(800);
    expect(site.hits.filter((h) => h === "/hero.glb").length).toBe(before);
    await c.close();
  });
});

describe("no WebGL", () => {
  it("steps down to the video loop and shows the page", async () => {
    const { c, p, errors } = await open("/index.en.html", {}, NO_WEBGL);
    expect(await tier(p)).toBe("video");
    await p.waitForSelector("#h3d video");
    expect(await p.locator("#h3d canvas").count()).toBe(0);
    expect(await p.locator("#h1").textContent()).toContain("calm");
    expect(errors).toEqual([]);
    await c.close();
  });

  it("falls to the poster when the loop is missing too", async () => {
    const c = await browser.newContext();
    await c.addInitScript(NO_WEBGL);
    await c.route("**/hero.webm", (r) => r.abort());
    const p = await c.newPage();
    await p.goto(site.url + "/index.en.html");
    await p.waitForFunction(() =>
      document.querySelector("#h3d video") === null, undefined,
    { timeout: 15000 });
    expect(await p.locator("#h3d img").isVisible()).toBe(true);
    await c.close();
  });

  it("steps down when the model fails to load", async () => {
    const c = await browser.newContext();
    await c.route("**/hero.glb", (r) => r.abort());
    const p = await c.newPage();
    await p.goto(site.url + "/index.en.html");
    // Wait for the reason, not for "not scene": before the page script
    // runs the tier is unset, which would end the wait at once.
    await p.waitForFunction(() =>
      document.getElementById("h3d")?.dataset.why?.includes(
        "scene failed") === true, undefined, { timeout: 30000 });
    expect(await p.locator("#h3d img").isVisible()).toBe(true);
    expect(await p.locator("#h3d").getAttribute("data-why"))
      .toContain("scene failed");
    await c.close();
  });
});

describe("right to left", () => {
  it("mirrors the layout and keeps Arabic letters joined", async () => {
    const { c, p } = await open("/index.ar.html");
    expect(await p.locator("html").getAttribute("dir")).toBe("rtl");
    const mode = await p.evaluate(() =>
      (window as never as { __site: { splitMode: string } }).__site.splitMode);
    expect(mode).toBe("words");
    const text = await p.locator("#h1").getAttribute("aria-label");
    const parts = await p.locator("#h1 .split-word").allTextContents();
    expect(parts.join(" ")).toBe(text);
    expect(await p.locator("#h1 .split-char").count()).toBe(0);
    const hero = await p.locator("#h3d").boundingBox();
    const box = await p.locator("#hero").boundingBox();
    expect(hero!.x - box!.x).toBeLessThan(box!.width / 4);
    await c.close();
  });

  it("puts the hero at the other edge in left-to-right", async () => {
    const { c, p } = await open("/index.en.html");
    const hero = await p.locator("#h3d").boundingBox();
    const box = await p.locator("#hero").boundingBox();
    expect(hero!.x - box!.x).toBeGreaterThan(box!.width / 4);
    await c.close();
  });
});

describe("near view, pause and phone budget", () => {
  it("loads the model only near view and pauses off screen", async () => {
    const { c, p } = await open("/index.far.html",
      { viewport: { width: 1280, height: 720 } });
    await p.waitForTimeout(800);
    expect(await p.locator("#h3d canvas").count()).toBe(0);
    const glb = () => site.hits.filter((h) => h === "/hero.glb").length;
    const before = glb();
    await p.evaluate(() => document.getElementById("h3d")!.scrollIntoView());
    await p.waitForSelector("#h3d[data-ready=true]", { timeout: 15000 });
    expect(glb()).toBe(before + 1);
    const frames = () => p.evaluate(() =>
      (window as never as { __site: { hero: { frames(): number } } })
        .__site.hero.frames());
    await p.waitForFunction(() =>
      (window as never as { __site: { hero: { frames(): number } } })
        .__site.hero.frames() > 2);
    await p.evaluate(() => window.scrollTo(0, 0));
    // The pause follows the observer, which is late when the machine
    // is busy: let the count settle, then it must stay still.
    let a = await frames();
    for (let i = 0; i < 40; i++) {
      await p.waitForTimeout(250);
      const b = await frames();
      if (b === a) break;
      a = b;
    }
    await p.waitForTimeout(600);
    expect(await frames()).toBe(a);
    await c.close();
  });

  it("caps the pixel ratio and skips smooth scroll on a phone", async () => {
    const { c, p } = await open("/index.en.html", {
      viewport: { width: 390, height: 844 }, deviceScaleFactor: 3,
      hasTouch: true, isMobile: true });
    await p.waitForSelector("#h3d[data-ready=true]", { timeout: 15000 });
    const dpr = await p.evaluate(() =>
      (window as never as { __site: { hero: { dpr(): number } } })
        .__site.hero.dpr());
    expect(dpr).toBeLessThanOrEqual(1.5);
    expect(await p.locator("html").getAttribute("data-smooth")).toBeNull();
    const w = await p.evaluate(() => document.documentElement.scrollWidth);
    expect(w).toBeLessThanOrEqual(390);
    await c.close();
  });

  it("keeps the first script small; three loads apart", async () => {
    const { gzipSync } = await import("node:zlib");
    const { readFileSync, readdirSync } = await import("node:fs");
    const { OUT } = await import("../scripts/build-demo");
    const size = (f: string) => gzipSync(readFileSync(`${OUT}/${f}`)).length;
    expect(size("main.js")).toBeLessThan(40 * 1024);
    const chunks = readdirSync(OUT).filter((f) => /^chunk-.*\.js$/.test(f))
      .sort((a, b) => size(b) - size(a));
    const three = chunks[0]!;
    expect(size(three)).toBeGreaterThan(size("main.js"));
    const { c, p } = await open("/index.en.html",
      { reducedMotion: "reduce" });
    const js = await p.evaluate(() => performance.getEntriesByType(
      "resource").map((e) => e.name).filter((n) => n.endsWith(".js")));
    expect(js.some((n) => n.endsWith(three))).toBe(false);
    expect(js.some((n) => /GLTF|lenis|hero-scene/.test(n))).toBe(false);
    await c.close();
  });
});

describe("page transitions", () => {
  it("leaves a plain link working", async () => {
    const { c, p } = await open("/index.en.html");
    await p.click("a[data-transition]");
    await p.waitForURL("**/index.ar.html");
    expect(await p.locator("html").getAttribute("lang")).toBe("ar");
    await c.close();
  });
});

// WR1: 3D scene blocks.
type Blocks = Record<string, {
  form(): string; reason(): string; frames(): number; frameMs(): number;
  budgetMs(): number; steps(): number;
  ready(): Promise<void>; dispose(): void;
}>;
const NAMES = ["turntable", "particles", "glass", "camera-path", "grid"];
const blocksOf = (p: import("playwright-core").Page) =>
  p.evaluate(async (names) => {
    const b = (window as never as { __scenes: Blocks }).__scenes;
    await Promise.all(names.map((n) => b[n]!.ready()));
    return Object.fromEntries(names.map((n) => [n,
      { form: b[n]!.form(), frames: b[n]!.frames() }]));
  }, NAMES);

describe("3D scene blocks", () => {
  it("draws on a desktop and stays in budget or steps down", async () => {
    const { c, p, errors } = await open("/scenes.en.html");
    const got = await blocksOf(p);
    for (const n of NAMES) expect(got[n]!.form).toMatch(/full|static/);
    const live = NAMES.filter((n) => got[n]!.form === "full");
    for (const n of live) {
      await p.evaluate((k) => document.getElementById("b-" + k)!
        .scrollIntoView(), n);
      await p.waitForFunction((k) =>
        (window as never as { __scenes: Blocks }).__scenes[k]!.frames() > 3,
      n);
      // The meter needs a full window of frames before it can step the
      // block down, so the rule holds once that has had time to run,
      // not at the first frames. Wait for it rather than sample once.
      await p.waitForFunction((k) => { const b = (window as never as
        { __scenes: Blocks }).__scenes[k]!;
        return b.frameMs() < b.budgetMs() * 3 || b.steps() > 0
          || (b.form() === "static" && b.reason() === "slow"); },
      n, { timeout: 30000 });
    }
    expect(errors).toEqual([]);
    await c.close();
  });

  it("gives still frames for reduced motion", async () => {
    const { c, p, errors } = await open("/scenes.ar.html",
      { reducedMotion: "reduce" });
    const got = await blocksOf(p);
    for (const n of NAMES) expect(got[n]!.form).toMatch(/still|static/);
    expect(errors).toEqual([]);
    await c.close();
  });

  it("uses the phone form on a narrow touch screen", async () => {
    const { c, p } = await open("/scenes.en.html",
      { viewport: { width: 390, height: 800 }, hasTouch: true,
        isMobile: true });
    const got = await blocksOf(p);
    for (const n of NAMES) expect(got[n]!.form).toMatch(/phone|static/);
    await c.close();
  });

  it("leaves the poster when WebGL is missing", async () => {
    const { c, p } = await open("/scenes.en.html", {}, NO_WEBGL);
    const got = await blocksOf(p);
    for (const n of NAMES) expect(got[n]!.form).toBe("static");
    expect(await p.locator("#b-grid img").count()).toBe(1);
    expect(await p.locator("#b-grid canvas").count()).toBe(0);
    await c.close();
  });

  it("disposes cleanly: no canvas left, no error", async () => {
    const { c, p, errors } = await open("/scenes.en.html");
    await blocksOf(p);
    await p.evaluate(() => Object.values((window as never as
      { __scenes: Blocks }).__scenes).forEach((b) => b.dispose()));
    expect(await p.locator("canvas").count()).toBe(0);
    expect(errors).toEqual([]);
    await c.close();
  });
});
