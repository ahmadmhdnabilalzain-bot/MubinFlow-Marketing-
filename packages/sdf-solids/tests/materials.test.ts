// The five materials in a real browser, on one sphere: clay is matte,
// lacquer has a hard highlight, metal reflects a studio, glass bends
// the page behind it, and a matcap paints from a picture.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MATERIAL_IDS } from "../src/index";
import { N, at, has, launch, lum, maskOf, meanDiff, page, pixels, shot,
  type Live } from "./helpers";

let l: Live;
beforeAll(async () => { if (has) l = await launch(); }, 60_000);
afterAll(async () => { await l?.browser.close(); });

const sphere = (material: string, bg: string, extra: object = {},
  matcap?: string) => pixels(l, { w: N, h: N, bg,
  ...(matcap ? { matcap } : {}),
  settings: { shape: "sphere", material, spin: 0, tilt: 0, ...extra } });
const body = async () => maskOf(await shot(l, "sphere"));
const bright = (px: number[]) => px.reduce((n, _, i) =>
  i % 4 === 0 && lum(px, i / 4) > 235 ? n + 1 : n, 0);
const spread = (px: number[], on: boolean[]) => {
  const v = on.flatMap((o, i) => o ? [lum(px, i)] : []);
  const m = v.reduce((a, b) => a + b, 0) / v.length;
  return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
};

describe.skipIf(!has)("clay, lacquer, metal", () => {
  it("clay is matte: no highlight; lacquer has one", async () => {
    const clay = await sphere("clay", "plain");
    const lacquer = await sphere("lacquer", "plain");
    const m = await body();
    const inside = (px: number[]) => px.filter((_, i) =>
      i % 4 === 0 && m.on[i / 4]!);
    expect(inside(clay).length).toBeGreaterThan(500);
    expect(bright(clay.map((v, i) => m.on[Math.floor(i / 4)]! ? v : 0)))
      .toBe(0);
    expect(bright(lacquer.map((v, i) => m.on[Math.floor(i / 4)]! ? v : 0)))
      .toBeGreaterThan(3);
  });
  it("metal reflects a studio: far more varied than clay", async () => {
    const m = await body();
    const clay = spread(await sphere("clay", "plain"), m.on);
    const metal = spread(await sphere("metal", "plain"), m.on);
    expect(metal).toBeGreaterThan(clay * 1.2);
  });
  it("the five materials all look different", async () => {
    const m = await body();
    const shots = await Promise.all(MATERIAL_IDS.map(
      (id) => sphere(id, "plain")));
    for (let i = 0; i < shots.length; i++)
      for (let j = i + 1; j < shots.length; j++)
        expect(meanDiff(shots[i]!, shots[j]!, m, 6),
          `${MATERIAL_IDS[i]} ${MATERIAL_IDS[j]}`).toBeGreaterThan(5);
  });
  it("the opaque three ignore the page behind them", async () => {
    const m = await body();
    for (const id of ["clay", "lacquer", "metal"])
      expect(meanDiff(await sphere(id, "plain"),
        await sphere(id, "stripes"), m), id).toBe(0);
  });
});

describe.skipIf(!has)("glass refracts the page behind it", () => {
  it("what the glass shows follows the page", async () => {
    const m = await body();
    const plain = await sphere("glass", "plain");
    const stripes = await sphere("glass", "stripes");
    expect(meanDiff(plain, stripes, m)).toBeGreaterThan(25);
  });
  it("and it is a lens: not the page straight through", async () => {
    const m = await body();
    const through = await page(l, { w: N, h: N, bg: "stripes" });
    expect(meanDiff(await sphere("glass", "stripes"), through, m))
      .toBeGreaterThan(25);
    const flat = await page(l, { w: N, h: N, bg: "plain" });
    expect(meanDiff(await sphere("glass", "plain"), flat, m))
      .toBeLessThan(meanDiff(await sphere("glass", "stripes"), through,
        m));
  });
  it("outside the glass the page is untouched", async () => {
    const px = await sphere("glass", "stripes");
    const through = await page(l, { w: N, h: N, bg: "stripes" });
    for (const [x, y] of [[2, 2], [N - 3, 4], [3, N - 3]] as const)
      expect(px.slice((y * N + x) * 4, (y * N + x) * 4 + 3))
        .toEqual(through.slice((y * N + x) * 4, (y * N + x) * 4 + 3));
  });
  it("its index and its dispersion bend the picture", async () => {
    const m = await body();
    const base = await sphere("glass", "stripes");
    expect(meanDiff(base, await sphere("glass", "stripes",
      { ior: 1.9 }), m)).toBeGreaterThan(5);
    expect(meanDiff(await sphere("glass", "stripes",
      { dispersion: 0 }), await sphere("glass", "stripes",
      { dispersion: 0.09 }), m)).toBeGreaterThan(1);
  });
  it("on a landing page it still reads as glass over the page",
    async () => {
    const m = await body();
    const px = await sphere("glass", "page");
    const through = await page(l, { w: N, h: N, bg: "page" });
    expect(meanDiff(px, through, m)).toBeGreaterThan(8);
  });
});

describe.skipIf(!has)("matcap and transparency", () => {
  it("a supplied picture paints the solid", async () => {
    const m = await body();
    const px = await sphere("matcap", "plain", {}, "magenta");
    let r = 0, g = 0, b = 0, n = 0;
    m.on.forEach((o, i) => { if (!o) return;
      r += px[i * 4]!; g += px[i * 4 + 1]!; b += px[i * 4 + 2]!; n++; });
    expect(r / n).toBeGreaterThan(200);
    expect(g / n).toBeLessThan(60);
    expect(b / n).toBeGreaterThan(200);
  });
  it("with no picture the palette paints it", async () => {
    const px = await sphere("matcap", "plain");
    const m = await body();
    expect(at(m, N / 2, N / 2)).toBe(true);
    const i = (N / 2 * N + N / 2) * 4;
    // The palette's blues, not the supplied picture's magenta.
    expect(px[i + 2]!).toBeGreaterThan(200);
    expect(px[i]!).toBeLessThan(150);
  });
  it("transparent output: empty outside, premultiplied inside",
    async () => {
    const px = await shot(l, "gem", { material: "metal" });
    expect(px.slice(0, 4)).toEqual([0, 0, 0, 0]);
    const i = (N / 2 * N + N / 2) * 4;
    expect(px[i + 3]).toBe(255);
    for (let k = 0; k < px.length; k += 4)
      for (let c = 0; c < 3; c++)
        expect(px[k + c]!).toBeLessThanOrEqual(px[k + 3]! + 1);
  });
});
