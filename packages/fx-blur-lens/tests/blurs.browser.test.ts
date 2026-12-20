// The blurs in real Chromium: each one changes pixels, none is blank,
// and each does what its name says on a card built to show it.
import { describe, expect, it } from "vitest";
import { diff, frame, has, lum, MID, N, openOnce, spread, sd }
  from "./harness";

openOnce();
const P = { w: 200, h: 150 };
const photo = { name: "photo", ...P };

describe.skipIf(!has)("gaussian blur", () => {
  it("softens an edge into a smooth, symmetric ramp", async () => {
    const o = await frame({ name: "edge" }, [{ id: "gaussian-blur",
      params: { radius: 12 } }]);
    expect(o.mode).toBe("webgl");
    const row = Array.from({ length: N }, (_, x) => lum(o, x, 40));
    for (let x = 1; x < N; x++)
      expect(row[x]!).toBeGreaterThanOrEqual(row[x - 1]! - 1);
    expect(row[MID - 14]!).toBeLessThan(6);
    expect(row[MID + 14]!).toBeGreaterThan(249);
    expect(Math.abs(row[MID - 3]! + row[MID + 3]! - 255)).toBeLessThan(8);
    expect(row[MID - 3]!).toBeGreaterThan(5);
  });
  it("keeps the total light and a flat colour flat", async () => {
    const a = await frame({ name: "dot", r: 3 });
    const o = await frame({ name: "dot", r: 3 }, [{ id: "gaussian-blur",
      params: { radius: 10 } }]);
    expect(spread(o, 0).total / spread(a, 0).total).toBeCloseTo(1, 1);
    const flat = await frame({ name: "dot", r: 0 }, [{ id: "gaussian-blur",
      params: { radius: 30 } }]);
    expect(diff(flat, await frame({ name: "dot", r: 0 })).max)
      .toBeLessThanOrEqual(1);
  });
  it("does not darken the rim of a clear layer", async () => {
    const o = await frame({ name: "clear" }, [{ id: "gaussian-blur",
      params: { radius: 14 } }], { under: "#808080" });
    let low = 255;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      low = Math.min(low, lum(o, x, y));
    expect(low).toBeGreaterThanOrEqual(126);
    expect(lum(o, MID, MID)).toBeGreaterThan(200);
  });
});

describe.skipIf(!has)("fast blur", () => {
  const fast = (r: number) => frame({ name: "edge" }, [{ id: "fast-blur",
    params: { radius: r } }]);
  it("takes five cheap passes and softens an edge", async () => {
    const o = await fast(12);
    expect(o.passes).toBe(8);
    expect(lum(o, MID - 16, 40)).toBeLessThan(6);
    expect(lum(o, MID + 16, 40)).toBeGreaterThan(249);
    const mid = lum(o, MID - 3, 40);
    expect(mid).toBeGreaterThan(4);
    expect(mid).toBeLessThan(120);
  });
  it("lands near the gaussian of the same radius", async () => {
    const src = await frame({ name: "stripes", period: 16 });
    const g = await frame({ name: "stripes", period: 16 },
      [{ id: "gaussian-blur", params: { radius: 12 } }]);
    const f = await frame({ name: "stripes", period: 16 },
      [{ id: "fast-blur", params: { radius: 12 } }]);
    expect(diff(f, g).mean).toBeLessThan(diff(src, g).mean * .4);
  });
});

describe.skipIf(!has)("bokeh blur", () => {
  it("spreads a point of light into a disc of its radius", async () => {
    const o = await frame({ name: "dot", r: 4 }, [{ id: "bokeh-blur",
      params: { radius: 16, highlights: 0 } }]);
    const ring = (r0: number, r1: number) => {
      let s = 0, n = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const r = Math.hypot(x - MID, y - MID);
        if (r >= r0 && r < r1) { s += lum(o, x, y) - 20; n++; }
      }
      return s / n;
    };
    expect(ring(5, 13)).toBeGreaterThan(8);
    expect(ring(5, 13)).toBeGreaterThan(ring(20, 26) * 8);
    expect(ring(20, 40)).toBeLessThan(1.5);
  });
  it("lets highlights bloom brighter than the dull parts", async () => {
    const dull = await frame({ name: "dot", r: 2 }, [{ id: "bokeh-blur",
      params: { radius: 14, highlights: 0 } }]);
    const hot = await frame({ name: "dot", r: 2 }, [{ id: "bokeh-blur",
      params: { radius: 14, highlights: 8 } }]);
    expect(spread(hot, 20).total).toBeGreaterThan(
      spread(dull, 20).total * 1.3);
  });
});

describe.skipIf(!has)("progressive blur", () => {
  const prog = (extra: Record<string, number> = {}) => frame(
    { name: "stripes", period: 8 }, [{ id: "progressive-blur",
      params: { radius: 24, band: .1, falloff: .3, ...extra } }]);
  const grad = (o: Awaited<ReturnType<typeof prog>>, y: number) => {
    let g = 0;
    for (let x = 1; x < N; x++) g += Math.abs(lum(o, x, y)
      - lum(o, x - 1, y));
    return g;
  };
  it("keeps the focus band sharp and blurs toward the top", async () => {
    const o = await prog();
    const src = await frame({ name: "stripes", period: 8 });
    expect(grad(o, MID)).toBeGreaterThan(grad(src, MID) * .95);
    expect(grad(o, 4)).toBeLessThan(grad(src, 4) * .25);
    expect(grad(o, N - 5)).toBeLessThan(grad(src, N - 5) * .25);
  });
  it("moves the band with position (0 is the top) and turns it",
    async () => {
    const src = await frame({ name: "stripes", period: 8 });
    const hi = await prog({ position: .15 });
    expect(grad(hi, 19)).toBeGreaterThan(grad(src, 19) * .95);
    expect(grad(hi, N - 5)).toBeLessThan(grad(src, N - 5) * .25);
    const turned = await prog({ angle: 90 });
    expect(grad(turned, 4)).toBeGreaterThan(0);
    expect(diff(turned, await prog()).mean).toBeGreaterThan(1);
  });
});

describe.skipIf(!has)("radial and zoom blur", () => {
  const at = { name: "dot", x: .75, y: .5, r: 2 };
  it("spin smears sideways round the centre, the centre stays", async () => {
    const o = await frame(at, [{ id: "radial-blur",
      params: { angle: 40 } }]);
    const s = spread(o, 20, Math.round(N * .75), MID);
    expect(s.vy).toBeGreaterThan(s.vx * 4);
    const c = await frame({ name: "dot", r: 2 }, [{ id: "radial-blur",
      params: { angle: 40 } }]);
    expect(lum(c, MID, MID)).toBeGreaterThan(250);
  });
  it("zoom smears along the line to the centre, the centre stays",
    async () => {
      const o = await frame(at, [{ id: "zoom-blur",
        params: { strength: .5 } }]);
      const s = spread(o, 20, Math.round(N * .75), MID);
      expect(s.vx).toBeGreaterThan(s.vy * 4);
      const c = await frame({ name: "dot", r: 2 }, [{ id: "zoom-blur",
        params: { strength: .5 } }]);
      expect(lum(c, MID, MID)).toBeGreaterThan(250);
    });
  it("follows the centre it is given", async () => {
    const o = await frame({ name: "dot", x: .25, y: .5, r: 2 },
      [{ id: "zoom-blur", params: { strength: .5, centre: [.25, .5] } }]);
    expect(lum(o, 32, MID)).toBeGreaterThan(250);
  });
});

describe.skipIf(!has)("on a photograph", () => {
  const solo: Record<string, Record<string, number>> = {
    "gaussian-blur": { radius: 10 }, "fast-blur": { radius: 10 },
    "bokeh-blur": { radius: 10 }, "progressive-blur": { radius: 20,
      band: .05 }, "radial-blur": { angle: 25 }, "zoom-blur":
    { strength: .3 } };
  for (const [id, params] of Object.entries(solo))
    it(`${id} changes the picture and leaves it a picture`, async () => {
      const src = await frame(photo, [], {}, 150);
      const o = await frame(photo, [{ id, params }], {}, 150);
      expect(o.mode).toBe("webgl");
      expect(diff(o, src).mean).toBeGreaterThan(.4);
      expect(sd(o)).toBeGreaterThan(10);
      expect(new Set(o.px.filter((_, i) => i % 4 === 0)).size)
        .toBeGreaterThan(40);
    });
  it("every blur at zero is the picture, unchanged", async () => {
    const src = await frame(photo, [], {}, 150);
    for (const [id, p] of [["gaussian-blur", { radius: 0 }],
      ["fast-blur", { radius: 0 }], ["bokeh-blur", { radius: 0 }],
      ["progressive-blur", { radius: 0 }], ["radial-blur", { angle: 0 }],
      ["zoom-blur", { strength: 0 }]] as const) {
      const o = await frame(photo, [{ id, params: p }], {}, 150);
      expect(diff(o, src).max, id).toBeLessThanOrEqual(1);
    }
  });
});

