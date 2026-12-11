import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import {
  NO_WEBGL, NO_WEBGPU, launchGpu, serveFixture, type Fixture,
} from "./gpu-fixture";

let fx: Fixture, browser: Browser;
beforeAll(async () => {
  fx = await serveFixture();
  browser = await launchGpu();
});
afterAll(async () => { await browser.close(); fx.close(); });

interface Opts { path?: string; init?: string; reduced?: boolean }
async function open(o: Opts = {}) {
  const c = await browser.newContext({ viewport: { width: 1000, height: 600 },
    reducedMotion: o.reduced ? "reduce" : "no-preference" });
  if (o.init) await c.addInitScript(o.init);
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await p.goto(fx.url + (o.path ?? "/"));
  await p.waitForFunction(() => "__field" in window);
  await p.evaluate(() => (window as never as { __field: { ready():
    Promise<void> } }).__field.ready());
  return { c, p, errors };
}

const info = (p: Page) => p.evaluate(() => {
  const f = (window as never as { __field: { rung(): string;
    log(): Array<{ step: string; detail: string }> } }).__field;
  const hero = document.getElementById("hero")!;
  return { rung: f.rung(), dom: hero.dataset["gpuRung"],
    log: f.log().map((e) => `${e.step}: ${e.detail}`),
    canvases: hero.querySelectorAll("canvas").length,
    posters: hero.querySelectorAll("[data-gpu-poster]").length };
});

const frames = (p: Page, n: number) => p.waitForFunction((k: number) =>
  (window as never as { __field: { frames(): number } }).__field.frames() >= k,
  n, { timeout: 45000 });

const read = (p: Page, n: number) => p.evaluate(async (k: number) =>
  Array.from((await (window as never as { __field: { readback(n: number):
    Promise<Float32Array | null> } }).__field.readback(k))!), n);

// Salt is every fourth particle; none may be past the membrane.
function checkRules(a: number[], aspect: number, dir: number) {
  let freshPast = 0;
  for (let i = 0; i < a.length / 4; i++) {
    const along = a[i * 4]! * dir, past = along > 0.18 * aspect + 1e-3;
    if (i % 4 === 0) expect(past, `salt ${i}`).toBe(false);
    else if (past) freshPast++;
  }
  expect(freshPast).toBeGreaterThan(10);
}

describe("each rung of the GPU ladder, forced", () => {
  it("rung 1: WebGPU draws, computes and obeys the rules", async () => {
    const { c, p, errors } = await open();
    const i = await info(p);
    expect(i.rung).toBe("webgpu");
    expect(i.dom).toBe("webgpu");
    expect(i.log.join("\n")).toContain("rung: webgpu (feature test passed)");
    await frames(p, 30);
    const a = await read(p, 2000);
    await frames(p, 60);
    const b = await read(p, 2000);
    expect(b).not.toEqual(a);
    checkRules(b, 1000 / 480 * 1, 1);
    expect(errors).toEqual([]);
    await c.close();
  });

  it("rung 2: with WebGPU off, WebGL2 draws and obeys the rules",
    async () => {
      const { c, p, errors } = await open({ path: "/?gpu=off" });
      const i = await info(p);
      expect(i.rung).toBe("webgl2");
      expect(i.log.join("\n")).toContain("skip: webgpu: switched off");
      await frames(p, 30);
      const a = await read(p, 2000);
      await frames(p, 60);
      const b = await read(p, 2000);
      expect(b).not.toEqual(a);
      checkRules(b, 1000 / 480, 1);
      expect(errors).toEqual([]);
      await c.close();
    });

  it("rung 2 also when the browser has no navigator.gpu", async () => {
    const { c, p } = await open({ init: NO_WEBGPU });
    const i = await info(p);
    expect(i.rung).toBe("webgl2");
    expect(i.log.join("\n")).toContain("skip: webgpu: no navigator.gpu");
    await c.close();
  });

  it("rung 3: with both off, the poster stays and no canvas is made",
    async () => {
      const { c, p, errors } = await open({ path: "/?gpu=off&webgl=off" });
      const i = await info(p);
      expect(i.rung).toBe("poster");
      expect(i.canvases).toBe(0);
      expect(i.posters).toBe(1);
      expect(errors).toEqual([]);
      await c.close();
    });

  it("rung 3: with the browser's WebGL really missing", async () => {
    const { c, p, errors } = await open({ path: "/?gpu=off", init: NO_WEBGL });
    const i = await info(p);
    expect(i.rung).toBe("poster");
    expect(i.canvases).toBe(0);
    expect(i.log.join("\n")).toContain("fail: webgl2");
    expect(errors).toEqual([]);
    await c.close();
  });

  it("falls through a rung that fails to start, and logs it", async () => {
    const { c, p } = await open({ path: "/?break=webgpu" });
    const i = await info(p);
    expect(i.rung).toBe("webgl2");
    expect(i.log.join("\n")).toContain("fail: webgpu: injected failure");
    expect(i.canvases).toBe(1);
    await c.close();
  });

  it("falls to the poster when both rungs fail", async () => {
    const { c, p } = await open({ path: "/?break=webgl2", init: NO_WEBGPU });
    expect((await info(p)).rung).toBe("poster");
    await c.close();
  });

  it("shows the poster only for reduced motion", async () => {
    const { c, p } = await open({ reduced: true });
    const i = await info(p);
    expect(i.rung).toBe("poster");
    expect(i.canvases).toBe(0);
    expect(i.log.join("\n")).toContain("skip: webgpu: reduced motion");
    await c.close();
  });

  it("flows right to left in Arabic on every live rung", async () => {
    for (const path of ["/?lang=ar", "/?lang=ar&gpu=off"]) {
      const { c, p } = await open({ path });
      await frames(p, 60);
      const a = await read(p, 2000);
      checkRules(a, 1000 / 480, -1);
      let vx = 0;
      for (let i = 1; i < a.length / 4; i += 4) vx += a[i * 4 + 2]!;
      expect(vx, path).toBeLessThan(0);
      await c.close();
    }
  });

  it("changes pixels when the canvas is on, on both live rungs",
    async () => {
      for (const path of ["/", "/?gpu=off"]) {
        const { c, p } = await open({ path });
        await frames(p, 30);
        await p.waitForTimeout(900);
        const hero = p.locator("#hero");
        const on = await hero.screenshot();
        await p.addStyleTag({ content: "canvas{display:none}" });
        const off = await hero.screenshot();
        expect(Buffer.compare(on, off), path).not.toBe(0);
        await c.close();
      }
    });
});
