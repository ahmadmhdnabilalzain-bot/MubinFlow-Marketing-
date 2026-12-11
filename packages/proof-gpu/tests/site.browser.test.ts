import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { chromium, type Browser, type Page } from "playwright-core";
import { join } from "node:path";
import { serve, type Served } from "../../site-judge/src/server";
import { DIST, buildSite } from "../scripts/build";

let srv: Served, b: Browser;
beforeAll(async () => {
  await buildSite();
  srv = await serve(DIST);
  b = await chromium.launch({
    executablePath: join(__dirname, "../scripts/chromium-gpu.sh"),
    args: ["--no-sandbox"] });
});
afterAll(async () => { await b.close(); await srv.close(); });

const NO_WEBGL = `const g = HTMLCanvasElement.prototype.getContext;
HTMLCanvasElement.prototype.getContext = function (t, ...a) {
  return /webgl/.test(t) ? null : g.call(this, t, ...a); };`;

async function open(q: string, o: { w?: number; init?: string } = {}) {
  const c = await b.newContext({ viewport: { width: o.w ?? 1280,
    height: 800 } });
  if (o.init) await c.addInitScript(o.init);
  const p = await c.newPage();
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => { if (m.type() === "error" &&
    !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await p.goto(new URL(q, srv.url).toString());
  await p.waitForFunction(() => "__field" in window);
  await p.evaluate(() => (window as never as { __field: { ready():
    Promise<void> } }).__field.ready());
  return { c, p, errors };
}
const rung = (p: Page) => p.evaluate(() =>
  document.querySelector("[data-field]")!.getAttribute("data-gpu-rung"));
const status = (p: Page) => p.locator("[data-status]").innerText();

describe("the proof hero on each rung", () => {
  it("WebGPU: live, labelled, with a working pause", async () => {
    const { c, p, errors } = await open("?lang=en");
    expect(await rung(p)).toBe("webgpu");
    expect(await status(p)).toMatch(/WebGPU compute, [\d,]+ particles/);
    const f = () => p.evaluate(() => (window as never as { __field: {
      frames(): number } }).__field.frames());
    await p.getByRole("button", { name: "Pause animation" }).click();
    const a = await f();
    await p.waitForTimeout(800);
    expect(await f()).toBe(a);
    await p.getByRole("button", { name: "Resume animation" }).click();
    await p.waitForTimeout(3000);
    expect(await f()).toBeGreaterThan(a);
    expect(errors).toEqual([]);
    await c.close();
  });
  it("WebGL2 when WebGPU is off", async () => {
    const { c, p, errors } = await open("?gpu=off");
    expect(await rung(p)).toBe("webgl2");
    expect(await status(p)).toMatch(/WebGL2, [\d,]+ particles/);
    expect(errors).toEqual([]);
    await c.close();
  });
  it("poster when both are off; the page still reads", async () => {
    const { c, p, errors } = await open("?gpu=off&webgl=off");
    expect(await rung(p)).toBe("poster");
    expect(await status(p)).toContain("Still picture");
    expect(await p.locator("[data-pause]").isHidden()).toBe(true);
    expect(await p.locator("h1").innerText()).toContain("sea becomes");
    expect(errors).toEqual([]);
    await c.close();
  });
  it("poster when WebGL is really missing and WebGPU is off",
    async () => {
      const { c, p } = await open("?gpu=off", { init: NO_WEBGL });
      expect(await rung(p)).toBe("poster");
      await c.close();
    });
  it("Arabic: right to left, Arabic status, live", async () => {
    const { c, p } = await open("?lang=ar");
    expect(await p.evaluate(() => document.documentElement.dir))
      .toBe("rtl");
    expect(await p.locator("h1").innerText()).toContain("البحر");
    expect(await status(p)).toContain("جسيم");
    expect(await rung(p)).toBe("webgpu");
    await c.close();
  });
  it("no sideways scroll at 390 px, English and Arabic", async () => {
    for (const q of ["?lang=en", "?lang=ar", "ar/"]) {
      const { c, p } = await open(q, { w: 390 });
      const over = await p.evaluate(() =>
        document.documentElement.scrollWidth - innerWidth);
      expect(over, q).toBeLessThanOrEqual(0);
      await c.close();
    }
  });
  it("one primary action in the hero, 44 px targets", async () => {
    const { c, p } = await open("?lang=en", { w: 390 });
    expect(await p.locator(".hero .btn").count()).toBe(1);
    for (const sel of [".hero .btn", ".lang", "[data-pause]"]) {
      const box = (await p.locator(sel).first().boundingBox())!;
      expect(box.height, sel).toBeGreaterThanOrEqual(44);
    }
    await c.close();
  });
});
