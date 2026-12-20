import { describe, expect, it } from "vitest";
import { screenFitRect } from "../src/index";

describe("where a recording lands on a screen", () => {
  it("cover fills a tall screen from a wide recording, centred", () => {
    const r = screenFitRect(1920, 1080, 400, 800, "cover");
    expect(r.dx).toBe(0); expect(r.dw).toBe(400); expect(r.dh).toBe(800);
    expect(r.sh).toBe(1080);
    expect(r.sw).toBeCloseTo(540);
    expect(r.sx).toBeCloseTo((1920 - 540) / 2);
    expect(r.sy).toBe(0);
  });
  it("cover trims the height of a tall recording on a wide screen", () => {
    const r = screenFitRect(500, 1000, 800, 400, "cover");
    expect(r.sw).toBe(500); expect(r.sh).toBeCloseTo(250);
    expect(r.sy).toBeCloseTo(375);
  });
  it("top keeps the top edge of a page capture", () => {
    const r = screenFitRect(500, 4000, 400, 800, "top");
    expect(r.sy).toBe(0); expect(r.sx).toBe(0);
    expect(r.sw).toBe(500); expect(r.sh).toBeCloseTo(1000);
  });
  it("contain shows it whole with bars on the long side", () => {
    const r = screenFitRect(1920, 1080, 400, 800, "contain");
    expect([r.sx, r.sy, r.sw, r.sh]).toEqual([0, 0, 1920, 1080]);
    expect(r.dw).toBe(400); expect(r.dh).toBeCloseTo(225);
    expect(r.dy).toBeCloseTo((800 - 225) / 2);
  });
  it("the same shape fits exactly", () => {
    for (const f of ["cover", "contain", "top"] as const) {
      const r = screenFitRect(400, 800, 200, 400, f);
      expect(r).toMatchObject({ sx: 0, sy: 0, sw: 400, sh: 800, dx: 0,
        dy: 0, dw: 200, dh: 400 });
    }
  });
  it("refuses a size of nothing", () => {
    expect(() => screenFitRect(0, 10, 10, 10, "cover")).toThrow(/above zero/);
  });
});
