import { describe, expect, it } from "vitest";
import { contrastRatio, onBackgrounds } from "../src/contrast";

const MARK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
  '<circle cx="50" cy="50" r="40" fill="#111111"/></svg>';

describe("contrast", () => {
  it("gives the WCAG reference values", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 6);
    expect(contrastRatio("#fff", "#fff")).toBeCloseTo(1, 6);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 2);
    expect(contrastRatio("#ffffff", "#777")).toBeCloseTo(4.48, 2);
  });

  it("renders the mark on each background", async () => {
    const r = await onBackgrounds(MARK, ["#ffffff", "#222222", "#cccccc"]);
    expect(r.map((x) => x.background)).toEqual(
      ["#ffffff", "#222222", "#cccccc"]);
    expect(r[0]!.contrast).toBeGreaterThan(15);
    expect(r[0]!.passes).toBe(true);
    expect(r[1]!.contrast).toBeLessThan(1.3);
    expect(r[1]!.passes).toBe(false);
    for (const x of r) {
      expect(x.png.subarray(1, 4).toString()).toBe("PNG");
    }
    expect(r[0]!.ink).toBe("#111111");
  });

  it("reports the weakest ink of a two-colour mark", async () => {
    const two = MARK.replace("</svg>", '<rect x="0" y="0" width="30" ' +
      'height="30" fill="#bbbbbb"/></svg>');
    const [w] = await onBackgrounds(two, ["#ffffff"]);
    expect(w!.worst).toBeLessThan(w!.contrast);
    expect(w!.worst).toBeCloseTo(contrastRatio("#bbbbbb", "#ffffff"), 1);
  });
});
