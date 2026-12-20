// Bloom, halation and chromatic aberration in real Chromium, on cards
// built to show each one, then all of the family together on a photo.
import { describe, expect, it } from "vitest";
import { ch, diff, frame, has, lum, MID, N, noGl, openOnce, sd }
  from "./harness";

openOnce();
const photo = { name: "photo", w: 150, h: 150 };
const bright = { name: "dot", r: 3 };
const glow = (id: string, params: Record<string, number | string> = {}) =>
  frame(bright, [{ id, params: { radius: 20, threshold: .7,
    intensity: 4, ...params } }]);

describe.skipIf(!has)("bloom", () => {
  it("spills light round a bright point and nowhere further", async () => {
    const o = await glow("bloom");
    expect(o.mode).toBe("webgl");
    expect(lum(o, MID + 9, MID)).toBeGreaterThan(20 + 8);
    expect(lum(o, MID + 9, MID)).toBeGreaterThan(lum(o, MID + 16, MID));
    expect(Math.abs(lum(o, MID + 40, MID) - 20)).toBeLessThanOrEqual(1);
    expect(Math.abs(lum(o, 4, 4) - 20)).toBeLessThanOrEqual(1);
  });
  it("leaves alone what is below the threshold", async () => {
    const dim = await frame({ name: "dot", r: 3 }, [{ id: "bloom",
      params: { threshold: 1, intensity: 6 } }]);
    const src = await frame({ name: "dot", r: 3 });
    expect(diff(dim, src).max).toBeLessThanOrEqual(1);
    const off = await glow("bloom", { intensity: 0 });
    expect(diff(off, src).max).toBeLessThanOrEqual(1);
  });
  it("grows with intensity and with radius", async () => {
    const lo = await glow("bloom", { intensity: 1 });
    const hi = await glow("bloom", { intensity: 6 });
    expect(lum(hi, MID + 9, MID)).toBeGreaterThan(lum(lo, MID + 9, MID));
    const far = (o: Awaited<ReturnType<typeof glow>>) => {
      let s = 0, n = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const r = Math.hypot(x - MID, y - MID);
        if (r > 24 && r < 36) { s += lum(o, x, y) - 20; n++; }
      }
      return s / n;
    };
    expect(far(await glow("bloom", { radius: 40 }))).toBeGreaterThan(
      far(await glow("bloom")) + .3);
  });
  it("takes the colour of what glows", async () => {
    const o = await frame({ name: "dot", r: 3 }, [{ id: "bloom",
      params: { radius: 20, threshold: .1, intensity: 6 } }],
    { under: "#000000" });
    expect(ch(o, MID + 8, MID, 0)).toBeGreaterThan(40);
  });
  it("glows round a bright shape on a clear layer", async () => {
    const src = await frame({ name: "clear" }, [], { under: "#000000" });
    const o = await frame({ name: "clear" }, [{ id: "bloom",
      params: { radius: 20, threshold: .5, intensity: 4 } }],
    { under: "#000000" });
    const x = Math.round(N * .35) - 6;
    expect(lum(src, x, MID)).toBe(0);
    expect(lum(o, x, MID)).toBeGreaterThan(8);
    expect(lum(o, MID, MID)).toBeGreaterThan(250);
  });
});

describe.skipIf(!has)("halation", () => {
  it("glows warm round a white point; bloom of it stays neutral",
    async () => {
      const h = await glow("halation", { radius: 24 });
      const b = await glow("bloom");
      const x = MID + 10;
      expect(ch(h, x, MID, 0) - ch(h, x, MID, 2)).toBeGreaterThan(8);
      expect(Math.abs(ch(b, x, MID, 0) - ch(b, x, MID, 2)))
        .toBeLessThanOrEqual(2);
    });
  it("takes the tint it is given", async () => {
    const o = await glow("halation", { tint: "#2040ff", radius: 24 });
    const x = MID + 10;
    expect(ch(o, x, MID, 2)).toBeGreaterThan(ch(o, x, MID, 0) + 8);
  });
  it("is the picture when its glow is turned off", async () => {
    const o = await glow("halation", { intensity: 0 });
    expect(diff(o, await frame(bright)).max).toBeLessThanOrEqual(1);
  });
});

describe.skipIf(!has)("chromatic aberration", () => {
  /** Where each colour's light sits along x. */
  const centroid = (o: Awaited<ReturnType<typeof frame>>, c: number) => {
    let t = 0, s = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const w = Math.max(ch(o, x, y, c) - 20, 0); t += w; s += w * x;
    }
    return s / t;
  };
  it("pulls red and blue apart along the line from the centre",
    async () => {
      const o = await frame({ name: "dot", x: .8, y: .5, r: 3 },
        [{ id: "chromatic-aberration", params: { amount: 8 } }]);
      const [r, g, b] = [0, 1, 2].map((c) => centroid(o, c)) as
        [number, number, number];
      expect(r).toBeLessThan(g - 1);
      expect(b).toBeGreaterThan(g + 1);
      expect(b - r).toBeLessThan(16);
    });
  it("leaves the centre alone", async () => {
    const o = await frame({ name: "dot", r: 3 },
      [{ id: "chromatic-aberration", params: { amount: 8 } }]);
    expect(Math.abs(centroid(o, 0) - centroid(o, 2))).toBeLessThan(.2);
  });
  it("can split at one angle everywhere instead", async () => {
    const o = await frame({ name: "dot", x: .3, y: .5, r: 3 },
      [{ id: "chromatic-aberration",
        params: { amount: 8, radial: 0, angle: 0 } }]);
    const sep = centroid(o, 2) - centroid(o, 0);
    expect(sep).toBeGreaterThan(2);
    expect(sep).toBeLessThan(16);
  });
  it("is the picture at amount 0", async () => {
    const o = await frame({ name: "dot", x: .8, r: 3 },
      [{ id: "chromatic-aberration", params: { amount: 0 } }]);
    expect(diff(o, await frame({ name: "dot", x: .8, r: 3 })).max)
      .toBeLessThanOrEqual(1);
  });
});

describe.skipIf(!has)("on a photograph", () => {
  const solo: Record<string, Record<string, number>> = {
    bloom: { threshold: .5, radius: 16 }, halation: { threshold: .5,
      radius: 24 }, "chromatic-aberration": { amount: 8 } };
  for (const [id, params] of Object.entries(solo))
    it(`${id} changes the picture and leaves it a picture`, async () => {
      const src = await frame(photo, [], {}, 150);
      const o = await frame(photo, [{ id, params }], {}, 150);
      expect(o.mode).toBe("webgl");
      expect(diff(o, src).mean).toBeGreaterThan(.4);
      expect(sd(o)).toBeGreaterThan(10);
    });
  it("eight of the family in a row still make a picture", async () => {
    const src = await frame(photo, [], {}, 150);
    const o = await frame(photo, [
      { id: "progressive-blur", params: { radius: 12, band: .1 } },
      { id: "gaussian-blur", params: { radius: 3 } },
      { id: "bokeh-blur", params: { radius: 4 } },
      { id: "radial-blur", params: { angle: 6 } },
      { id: "zoom-blur", params: { strength: .08 } },
      { id: "bloom", params: { threshold: .6, radius: 16 } },
      { id: "halation", params: { threshold: .6, radius: 24 } },
      { id: "chromatic-aberration", params: { amount: 4 } }], {}, 150);
    expect(o.mode).toBe("webgl");
    expect(o.passes).toBe(3 + 2 + 2 + 1 + 1 + 1 + 1 + 1 + 1);
    expect(diff(o, src).mean).toBeGreaterThan(.8);
    expect(sd(o)).toBeGreaterThan(10);
  });
  it("without WebGL the stack still draws, effects left out", async () => {
    const o = await noGl({ name: "photo", w: 150, h: 150 },
      [{ id: "bloom" }, { id: "chromatic-aberration" }]);
    expect(o.mode).toBe("still");
    expect(o.reason).toMatch(/WebGL2 is not available/);
    expect(sd(o)).toBeGreaterThan(10);
  });
});
