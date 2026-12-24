// Dot, grid, hatch, ring, band, zigzag and spot surfaces are drawn
// patterns: none is offered for a client page (5bc).
import { describe, expect, it } from "vitest";
import { SURFACE_ELEMENTS } from "../src/elements/bank-surface/specs";
import { CSS_SURFACES } from "../src/elements/bank-surface/css-surfaces";

const GONE = ["grid", "dots", "lines", "rows", "cols", "check", "hatch",
  "paper", "plus", "tiles", "fade", "drift", "ink", "rings", "bands",
  "zig", "spot"];

describe("drawn surfaces", () => {
  it.each(GONE)("offers no sf-%s and keeps no style for it", (n) => {
    const ids = SURFACE_ELEMENTS.map((e) => e.id);
    expect(ids.some((i) => i.endsWith(`sf-${n}`))).toBe(false);
    expect(CSS_SURFACES).not.toMatch(new RegExp(`\\.mfb-sf-${n}\\b`));
  });
  it("shades only a real picture with the vignette", () => {
    const rules = CSS_SURFACES.split("}").filter((r) =>
      r.includes(".mfb-sf-vignette") && r.includes("gradient"));
    expect(rules.length).toBe(1);
    expect(rules[0]).toContain(".mfb-sf-vignette:has(img)::after");
  });
  it("still offers plain surfaces", () => {
    expect(SURFACE_ELEMENTS.some((e) => e.id.endsWith("sf-plain")))
      .toBe(true);
  });
});
