import { describe, expect, it } from "vitest";
import { drawGround, landColour } from "./ground";
import { fetchHeightGrid } from "./elevation";
import { frameFor } from "./geo";
import { BOX, fakeFetch } from "./fixtures";
import { fillPolygon, newRaster, drawLine } from "./raster";
import { standInTown } from "./stand-in";

describe("ground texture", () => {
  it("fills polygons even-odd and draws thick lines", () => {
    const r = newRaster(20, 20, [0, 0, 0]);
    fillPolygon(r, [[2, 2], [10, 2], [10, 10], [2, 10]], [255, 0, 0]);
    expect(r.data[(5 * 20 + 5) * 4]).toBe(255);
    expect(r.data[(5 * 20 + 15) * 4]).toBe(0);
    drawLine(r, [[0, 15], [19, 15]], 3, [0, 255, 0]);
    expect(r.data[(15 * 20 + 9) * 4 + 1]).toBe(255);
    expect(r.data[(18 * 20 + 9) * 4 + 1]).toBe(0);
  });
  it("colours land by its tag", () => {
    expect(landColour({ leisure: "park" })).not.toEqual(
      landColour({ landuse: "industrial" }));
    expect(landColour({})).toEqual(landColour({ foo: "bar" }));
  });
  it("draws water, roads and shade from the vector data", async () => {
    const g = await fetchHeightGrid(BOX, 33, 33, fakeFetch());
    const r = drawGround(256, g, frameFor(BOX), standInTown(BOX, 1, 3));
    expect(r.width).toBe(256);
    const px = new Set<string>();
    for (let i = 0; i < r.width * r.height; i += 7)
      px.add([...r.data.subarray(i * 4, i * 4 + 3)].join());
    expect(px.size).toBeGreaterThan(10);
    // The pond sits at 82-95 % east, 10-22 % up from the south edge.
    const wx = Math.round(0.88 * 255), wy = Math.round((1 - 0.16) * 255);
    const i = (wy * 256 + wx) * 4;
    expect(r.data[i + 2]!).toBeGreaterThan(r.data[i]!);
  });
});
