import { describe, expect, it } from "vitest";
import { decodeTerrarium, fetchHeightGrid, heightAt, pickZoom,
  terrariumUrl } from "./elevation";
import { BOX, fakeFetch, hill } from "./fixtures";
import { decodePng } from "./png";
import { terrariumTile } from "./fixtures";

describe("elevation", () => {
  it("decodes the Terrarium packing", () => {
    const r = { width: 1, height: 1, channels: 3,
      data: new Uint8Array([128, 10, 128]) };
    expect(decodeTerrarium(r, 0)).toBeCloseTo(10.5, 6);
    const t = decodePng(terrariumTile(8, 10, 10));
    expect(Number.isFinite(decodeTerrarium(t, 0))).toBe(true);
  });
  it("builds the tile url from the open bucket", () => {
    expect(terrariumUrl(9, 1, 2)).toBe("https://s3.amazonaws.com/"
      + "elevation-tiles-prod/terrarium/9/1/2.png");
  });
  it("picks a zoom near the wanted cell size and within the cap", () => {
    const z = pickZoom(BOX, 30);
    expect(z).toBeGreaterThan(8);
    expect(z).toBeLessThanOrEqual(14);
    expect(pickZoom(BOX, 1)).toBeLessThanOrEqual(14);
    expect(pickZoom({ west: 50, south: 20, east: 56, north: 26 }, 5))
      .toBeLessThan(10);
  });
  it("samples a known surface to within a few metres", async () => {
    const log: string[] = [];
    const g = await fetchHeightGrid(BOX, 33, 33, fakeFetch(log));
    expect(log.length).toBeGreaterThan(0);
    expect(log.length).toBeLessThanOrEqual(64);
    for (const [r, c] of [[0, 0], [16, 16], [32, 32], [8, 24]] as const) {
      const lon = BOX.west + ((BOX.east - BOX.west) * c) / 32;
      const lat = BOX.north - ((BOX.north - BOX.south) * r) / 32;
      expect(Math.abs(g.heights[r * 33 + c]! - hill(lon, lat)))
        .toBeLessThan(4);
    }
    expect(g.max).toBeGreaterThan(g.min);
    expect(heightAt(g, 0.5, 0.5)).toBeCloseTo(g.heights[16 * 33 + 16]!, 3);
    expect(heightAt(g, -3, 9)).toBe(g.heights[32 * 33]);
  });
  it("refuses a box that needs too many tiles", async () => {
    const wide = { west: 50, south: 20, east: 56, north: 26 };
    await expect(fetchHeightGrid(wide, 9, 9, fakeFetch(), 12))
      .rejects.toThrow(/too many tiles/);
  });
});
