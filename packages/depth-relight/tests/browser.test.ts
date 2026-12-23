// The WebGL2 relight, in headless Chromium: it matches the reference
// on the CPU, follows the pointer and the light, and falls back.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Browser, Page } from "playwright-core";
import { renderScene, type Light } from "../src/index";
import { bundle, chromiumFound, openPage } from "../live/bundle";
import { depthOf, grey, meanDiff, pictureOf } from "./helpers";
import { marketingFromRgba8 } from "@payroll/marketing-image-effects";

const has = chromiumFound();
let browser: Browser, page: Page;
beforeAll(async () => {
  if (!has) return;
  ({ browser, page } = await openPage(await bundle()));
}, 60_000);
afterAll(async () => { await browser?.close(); });

const w = 96, h = 64;
const photo = pictureOf((x, y) => [0.3 + x / 200, 0.5 - y / 300,
  0.4 + 0.2 * Math.sin(x / 6)], w, h);
const depth = depthOf((x, y) => Math.max(0,
  1 - Math.hypot(x - 48, y - 32) / 26), w, h);
const lights: Light[] = [
  { kind: "point", x: 0.2, y: 0.3, z: 0.25, colour: [1, 0.9, 0.7],
    intensity: 1, radius: 0.7 },
  { kind: "window", angle: 20, elevation: 35, colour: [0.8, 0.9, 1],
    intensity: 0.6, cols: 3, rows: 2, bar: 0.2 },
];
const opts = { ambient: 0.25, strength: 0.05, focus: 0.4 };

const gl = (pointer: { x: number; y: number }, ls: Light[] = lights) =>
  page.evaluate(([p, d, po, l, o, W, H]) => (globalThis as unknown as {
    LIVE: { frame: (...a: unknown[]) => number[] } }).LIVE.frame(
    p, d, po, l, o, W, H), [Array.from(photo.data), Array.from(depth.data),
    pointer, ls, opts, w, h] as const)
    .then((px) => marketingFromRgba8(w, h, px as number[]));

describe.skipIf(!has)("relight in a browser", () => {
  it("matches the CPU reference", async () => {
    const p = { x: 0.4, y: -0.3 };
    const cpu = renderScene(photo, depth, { ...opts, lights, pointer: p });
    expect(meanDiff(await gl(p), cpu)).toBeLessThan(0.005);
  });
  it("matches the CPU reference with a tri light", async () => {
    const cone: Light[] = [{ kind: "tri", x: 0.3, y: 0.2, z: 0.5,
      aimX: 0.55, aimY: 0.6, angle: 28, edge: 0.4, colour: [1, 0.95, 0.8],
      intensity: 1.5, radius: 0.8 }];
    const p = { x: -0.2, y: 0.1 };
    const cpu = renderScene(photo, depth, { ...opts, lights: cone,
      pointer: p });
    const got = await gl(p, cone);
    expect(meanDiff(got, cpu)).toBeLessThan(0.005);
    expect(meanDiff(got, await gl(p, lights))).toBeGreaterThan(0.01);
  });
  it("moves with the pointer and with the light", async () => {
    const a = await gl({ x: -1, y: 0 }), b = await gl({ x: 1, y: 0 });
    expect(meanDiff(a, b)).toBeGreaterThan(0.005);
    const moved = lights.map((l) => l.kind === "point"
      ? { ...l, x: 0.8 } : l);
    expect(meanDiff(await gl({ x: 0, y: 0 }),
      await gl({ x: 0, y: 0 }, moved))).toBeGreaterThan(0.01);
  });
  it("follows real pointer events on the canvas", async () => {
    const moved = await page.evaluate(([p, d, l, o, W, H]) =>
      (globalThis as unknown as { LIVE: { track: (...a: unknown[]) =>
        Promise<number> } }).LIVE.track(p, d, l, o, W, H),
    [Array.from(photo.data), Array.from(depth.data), lights, opts, w,
      h] as const);
    expect(moved).toBeGreaterThan(0.2);
  });
  it("keeps the caller's canvas through a resize and a lost context",
    async () => {
      const r = await page.evaluate(([W, H]) => (globalThis as unknown as {
        LIVE: { follow: (...a: unknown[]) => Promise<object> } }).LIVE
        .follow(W, H), [w, h] as const);
      expect(r).toEqual({ wide: w, narrow: 24, again: w, mode: "still",
        alpha: 128, kept: true, pixels: w });
    });
  it("falls back to the photo when WebGL2 is missing", async () => {
    const r = await page.evaluate(() => (globalThis as unknown as {
      LIVE: { noGl: () => { mode: string } } }).LIVE.noGl());
    expect(r.mode).toBe("still");
  });
});
