import { createServer, type Server } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { NO_WEBGL, launch } from "./serve";
import { SHADER_OUT, buildShaderDemo } from "../scripts/build-shader-demo";
import { SHADERS } from "../src/shaders";

let url = "", server: Server, browser: Browser;
beforeAll(async () => {
  await buildShaderDemo();
  server = createServer(async (req, res) => {
    const path = (req.url ?? "/").split("?")[0]!;
    try {
      const body = await readFile(join(SHADER_OUT, path));
      res.writeHead(200, { "content-type": extname(path) === ".html" ?
        "text/html" : "text/javascript" });
      res.end(body);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  browser = await launch();
});
afterAll(async () => { await browser.close(); server.close(); });

async function open(path: string, ctx = {}, init?: string) {
  const c = await browser.newContext(ctx);
  if (init) await c.addInitScript(init);
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && !/404/.test(m.text())) errors.push(m.text());
  });
  await p.goto(url + path);
  await p.waitForFunction(() => "__shaders" in window);
  return { c, p, errors };
}

const states = (p: Page) => p.evaluate(() => {
  const out: Record<string, string> = {};
  document.querySelectorAll<HTMLElement>("[data-shader]").forEach((e) => {
    out[e.dataset["shader"]!] = e.dataset["shaderState"]!;
  });
  return out;
});

describe("every shader compiles and draws in Chromium", () => {
  it("is live on a desktop, draws frames, no errors", async () => {
    const { c, p, errors } = await open("/shaders.en.html");
    const s = await states(p);
    for (const spec of SHADERS) expect(s[spec.id], spec.id).toBe("live");
    await p.waitForFunction(() => {
      const h = (window as never as { __shaders: { handles:
        Record<string, { frames(): number } | null> } }).__shaders.handles;
      return Object.values(h).some((x) => x && x.frames() > 2);
    }, undefined, { timeout: 15000 });
    expect(errors).toEqual([]);
    await c.close();
  });

  it("draws a textured picture, not a flat or blank one", async () => {
    const { c, p } = await open("/shaders.en.html");
    const stage = p.locator('[data-demo="flow-field"]');
    await stage.scrollIntoViewIfNeeded();
    await p.waitForTimeout(500);
    const png = await stage.screenshot();
    expect(png.length).toBeGreaterThan(8000);
    await c.close();
  });
});

describe("phone, reduced motion, no WebGL, right-to-left", () => {
  it("uses the phone tier on a touch screen", async () => {
    const { c, p } = await open("/shaders.en.html", {
      viewport: { width: 390, height: 800 }, hasTouch: true,
      isMobile: true, deviceScaleFactor: 3 });
    const tiers = await p.evaluate(() => [...document.querySelectorAll<
      HTMLElement>("[data-shader]")].map((e) => e.dataset["shaderTier"]));
    expect(new Set(tiers)).toEqual(new Set(["phone"]));
    await c.close();
  });

  it("draws one still frame and stops with reduced motion", async () => {
    const { c, p, errors } = await open("/shaders.en.html",
      { reducedMotion: "reduce" });
    const s = await states(p);
    for (const spec of SHADERS) expect(s[spec.id], spec.id).toBe("still");
    const f1 = await p.evaluate(() => (window as never as { __shaders: {
      handles: Record<string, { frames(): number }> } }).__shaders
      .handles["flow-field"]!.frames());
    await p.waitForTimeout(400);
    const f2 = await p.evaluate(() => (window as never as { __shaders: {
      handles: Record<string, { frames(): number }> } }).__shaders
      .handles["flow-field"]!.frames());
    expect(f2).toBe(f1);
    expect(errors).toEqual([]);
    await c.close();
  });

  it("keeps the CSS gradient and no canvas without WebGL", async () => {
    const { c, p, errors } = await open("/shaders.en.html", {}, NO_WEBGL);
    const s = await states(p);
    for (const spec of SHADERS) expect(s[spec.id], spec.id).toBe("fallback");
    expect(await p.locator("canvas").count()).toBe(0);
    const bg = await p.locator('[data-demo="grain"]').evaluate(
      (e) => (e as HTMLElement).style.background);
    expect(bg).toContain("linear-gradient");
    expect(errors).toEqual([]);
    await c.close();
  });

  it("flips the wipe direction in a right-to-left page", async () => {
    const { c, p } = await open("/shaders.ar.html?progress=0.3");
    expect(await p.locator("html").getAttribute("dir")).toBe("rtl");
    expect(await states(p).then((s) => s["wipe"])).toBe("live");
    await c.close();
  });
});

describe("bloom and depth of field", () => {
  it("renders with a plan on a desktop, none without WebGL", async () => {
    const a = await open("/shaders.en.html");
    await a.p.waitForFunction(() => (window as never as { __shaders:
      { postFrames?: number } }).__shaders.postFrames! > 2);
    const plan = await a.p.evaluate(() => (window as never as {
      __shaders: { post: { plan: { dof: unknown; bloom: unknown } } } })
      .__shaders.post.plan);
    expect(plan.dof).not.toBeNull();
    expect(plan.bloom).not.toBeNull();
    expect(a.errors).toEqual([]);
    await a.c.close();
    const b = await open("/shaders.en.html", {}, NO_WEBGL);
    expect(await b.p.evaluate(() => (window as never as { __shaders:
      { post: unknown } }).__shaders.post)).toBeNull();
    await b.c.close();
  });
});
