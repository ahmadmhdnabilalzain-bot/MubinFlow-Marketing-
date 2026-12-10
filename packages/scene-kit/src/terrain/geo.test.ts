import { describe, expect, it } from "vitest";
import { centre, frameFor, fromLocal, sizeMetres, tileLonLat, tileXY,
  tilesFor, toLocal, validateBBox } from "./geo";
import { BOX } from "./fixtures";

describe("geo", () => {
  it("rejects bad boxes", () => {
    expect(() => validateBBox({ west: 2, south: 0, east: 1, north: 1 }))
      .toThrow(/west < east/);
    expect(() => validateBBox({ west: 0, south: 0, east: NaN, north: 1 }))
      .toThrow(/number/);
    expect(() => validateBBox({ west: 55, south: 24, east: 56, north: 25 }))
      .toThrow(/split the place/);
    expect(validateBBox(BOX)).toEqual(BOX);
  });
  it("local frame round trips and is metric", () => {
    const f = frameFor(BOX);
    const p = fromLocal(f, 1500, -800);
    const [x, y] = toLocal(f, p);
    expect(x).toBeCloseTo(1500, 6);
    expect(y).toBeCloseTo(-800, 6);
    const s = sizeMetres(BOX);
    expect(s.depth).toBeGreaterThan(22000);
    expect(s.width).toBeLessThan(s.depth);
    expect(centre(BOX)).toEqual({ lon: 55.5, lat: 24.5 });
  });
  it("tile maths inverts", () => {
    const [x, y] = tileXY({ lon: 55.5, lat: 24.5 }, 12);
    const p = tileLonLat(x, y, 12);
    expect(p.lon).toBeCloseTo(55.5, 9);
    expect(p.lat).toBeCloseTo(24.5, 9);
    expect(tileXY({ lon: 0, lat: 0 }, 1)).toEqual([1, 1]);
  });
  it("lists the tiles covering a box", () => {
    const t = tilesFor(BOX, 10);
    expect(t.x1).toBeGreaterThanOrEqual(t.x0);
    expect(t.y1).toBeGreaterThanOrEqual(t.y0);
  });
});
