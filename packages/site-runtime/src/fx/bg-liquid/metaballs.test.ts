import { describe, expect, it } from "vitest";
import { MAX_BLOBS, THRESHOLD, fieldAt, heightOf, metaballFragment }
  from "./metaballs";
import { makeBlobs } from "./sim";

describe("metaballs", () => {
  it("merge: the field between two near blobs passes the threshold", () => {
    const [a, b] = makeBlobs(1, 3, 1.7);
    a!.x = -0.15; a!.y = 0; b!.x = 0.15; b!.y = 0; a!.r = b!.r = 0.2;
    const lone = fieldAt([a!], 0, 0), pair = fieldAt([a!, b!], 0, 0);
    expect(pair).toBeGreaterThan(lone);
    expect(pair).toBeGreaterThan(THRESHOLD);
  });
  it("is lowest far from every blob and never negative or NaN", () => {
    const bl = makeBlobs(4, 6, 1.7);
    for (let i = 0; i < 200; i++) {
      const f = fieldAt(bl, Math.sin(i) * 3, Math.cos(i) * 3);
      expect(f).toBeGreaterThan(0);
      expect(Number.isFinite(f)).toBe(true);
    }
    expect(fieldAt(bl, 40, 40)).toBeLessThan(0.1);
  });
  it("maps height inside 0..1", () => {
    expect(heightOf(0)).toBe(0);
    expect(heightOf(1e9)).toBe(1);
  });
  it("gives the shader room for every blob", () => {
    expect(metaballFragment).toContain(`u_b[${MAX_BLOBS}]`);
    expect(makeBlobs(1, 99, 1)).toHaveLength(MAX_BLOBS);
  });
});
