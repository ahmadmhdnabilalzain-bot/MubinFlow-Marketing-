// The seven shapes in a real browser: each compiles with every
// material, makes a silhouette of its own, and has the form its name
// promises (a hole in the torus, five tips on the star, a long band).
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MATERIAL_IDS, SHAPE_IDS } from "../src/index";
import { N, area, at, box, differ, has, launch, maskOf, pixels,
  programs, rowWidth, shot, type Live } from "./helpers";

let l: Live;
beforeAll(async () => { if (has) l = await launch(); }, 60_000);
afterAll(async () => { await l?.browser.close(); });

const mask = async (shape: string, extra: object = {}) =>
  maskOf(await shot(l, shape, extra));
// World units to pixels at 128 px: one unit is N/2 / (3.2/2.4) px.
const U = N / 2 / (3.2 / 2.4);

describe.skipIf(!has)("every shape in every material", () => {
  it("compiles and draws all 35 programs, none blank", async () => {
    for (const shape of SHAPE_IDS) for (const material of MATERIAL_IDS) {
      const px = await pixels(l, { w: 64, h: 64, bg: "plain",
        settings: { shape, material, transparent: true } });
      const m = maskOf(px, 64, 64);
      expect(area(m), `${shape}/${material}`).toBeGreaterThan(0.03);
      expect(area(m), `${shape}/${material}`).toBeLessThan(0.8);
    }
    expect(await programs(l)).toBeGreaterThanOrEqual(35);
  }, 120_000);
});

describe.skipIf(!has)("silhouettes", () => {
  it("each shape sits inside the frame with its corners empty",
    async () => {
    for (const s of SHAPE_IDS) {
      const m = await mask(s);
      expect(area(m), s).toBeGreaterThan(0.04);
      for (const [x, y] of [[0, 0], [N - 1, 0], [0, N - 1],
        [N - 1, N - 1]] as const) expect(at(m, x, y), s).toBe(false);
    }
  }, 60_000);
  it("no two shapes make the same silhouette", async () => {
    const m = await Promise.all(SHAPE_IDS.map((s) => mask(s)));
    for (let i = 0; i < m.length; i++)
      for (let j = i + 1; j < m.length; j++)
        expect(differ(m[i]!, m[j]!), `${SHAPE_IDS[i]} ${SHAPE_IDS[j]}`)
          .toBeGreaterThan(0.015);
  }, 60_000);
  it("moves with time: the blob melts, the sphere does not",
    async () => {
    const blob = async (t: number) =>
      maskOf(await shot(l, "blob", {}, { t }));
    expect(differ(await blob(0), await blob(3))).toBeGreaterThan(0.01);
    const sp = async (t: number) =>
      maskOf(await shot(l, "sphere", {}, { t }));
    expect(differ(await sp(0), await sp(3))).toBe(0);
  }, 60_000);
});

describe.skipIf(!has)("each shape is what it is called", () => {
  it("sphere: round, as wide as tall, filling pi/4 of its box",
    async () => {
    const m = await mask("sphere");
    const b = box(m);
    expect(Math.abs(b.width - b.height)).toBeLessThanOrEqual(2);
    expect(area(m) * N * N / (b.width * b.height))
      .toBeGreaterThan(0.74);
    expect(area(m) * N * N / (b.width * b.height)).toBeLessThan(0.82);
    expect(b.width / U).toBeGreaterThan(1.6);
    expect(b.width / U).toBeLessThan(1.8);
  });
  it("torus: a ring seen face on has a hole, the same ring edge on "
    + "does not", async () => {
    const face = await mask("torus", { tilt: 1.5 });
    expect(at(face, N / 2, N / 2)).toBe(false);
    expect(at(face, N / 2 + Math.round(.62 * U), N / 2)).toBe(true);
    const edge = await mask("torus", { tilt: 0 });
    expect(at(edge, N / 2, N / 2)).toBe(true);
    expect(box(edge).height).toBeLessThan(box(edge).width * .6);
  });
  it("gem: faceted, left-right symmetric, less round than the sphere",
    async () => {
    const m = await mask("gem");
    const flip = { ...m, on: m.on.map((_, i) =>
      m.on[Math.floor(i / N) * N + (N - 1 - (i % N))]!) };
    expect(differ(m, flip)).toBeLessThan(0.01);
    const b = box(m);
    expect(area(m) * N * N / (b.width * b.height)).toBeLessThan(0.7);
    expect(area(m) * N * N / (b.width * b.height)).toBeGreaterThan(0.4);
    expect(rowWidth(m, b.y0 + 2)).toBeGreaterThan(8);
  });
  it("blob: a lump, not a circle", async () => {
    const m = await mask("blob");
    const b = box(m);
    expect(area(m) * N * N / (b.width * b.height)).toBeLessThan(0.78);
  });
  it("star: five tips and four notches around a solid centre",
    async () => {
    const m = await mask("star");
    const r = Math.round(.7 * U);
    const ray = (deg: number, rad: number) => at(m,
      Math.round(N / 2 + rad * Math.sin(deg * Math.PI / 180)),
      Math.round(N / 2 - rad * Math.cos(deg * Math.PI / 180)));
    for (const tip of [0, 72, 144, 216, 288])
      expect(ray(tip, r), `tip ${tip}`).toBe(true);
    for (const notch of [36, 108, 180, 252, 324])
      expect(ray(notch, r), `notch ${notch}`).toBe(false);
    expect(ray(36, Math.round(.25 * U))).toBe(true);
  });
  it("link: a ring with a hole, taller than wide", async () => {
    const m = await mask("link");
    const b = box(m);
    expect(at(m, N / 2, N / 2)).toBe(false);
    expect(b.height / b.width).toBeGreaterThan(1.4);
  });
  it("ribbon: a long band, wider than tall", async () => {
    const m = await mask("ribbon");
    const b = box(m);
    expect(b.width / b.height).toBeGreaterThan(1.6);
    expect(area(m)).toBeLessThan(0.3);
  });
});

describe.skipIf(!has)("twist, bend and taper", () => {
  it("twist turns the star about the up axis", async () => {
    const flat = await mask("star", { tilt: 0.4 });
    const twisted = await mask("star", { tilt: 0.4, twist: 2 });
    expect(differ(flat, twisted)).toBeGreaterThan(0.03);
  });
  it("bend curls the ribbon: it gets taller and its ends rise",
    async () => {
    const flat = box(await mask("ribbon"));
    const m = await mask("ribbon", { bend: 1 });
    expect(box(m).height).toBeGreaterThan(flat.height * 1.5);
  });
  it("a negative taper narrows the top, a positive one the bottom",
    async () => {
    const row = (m: ReturnType<typeof maskOf>, dy: number) =>
      rowWidth(m, N / 2 + dy);
    const plain = await mask("sphere");
    expect(Math.abs(row(plain, -22) / row(plain, 22) - 1))
      .toBeLessThan(0.04);
    const narrowTop = await mask("sphere", { taper: -0.6 });
    expect(row(narrowTop, -22)).toBeLessThan(row(narrowTop, 22) * 0.9);
    const narrowFoot = await mask("sphere", { taper: 0.6 });
    expect(row(narrowFoot, 22)).toBeLessThan(row(narrowFoot, -22) * 0.9);
  });
  it("the three stack, and at zero they change nothing", async () => {
    const base = await mask("gem");
    expect(differ(base, await mask("gem",
      { twist: 0, bend: 0, taper: 0 }))).toBe(0);
    const all = await mask("gem", { twist: 1.5, bend: .5, taper: -.4 });
    expect(differ(base, all)).toBeGreaterThan(0.03);
    expect(area(all)).toBeGreaterThan(0.04);
  });
});
