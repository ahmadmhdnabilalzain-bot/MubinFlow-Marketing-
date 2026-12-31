import { describe, expect, it } from "vitest";
import { MARKETING_EFFECT_NAMES, MARKETING_OFFERED_EFFECTS, PRESET_NAMES }
  from "@payroll/marketing-site-shaders";
import { marketingBuildCatalogue, marketingCounts } from "../src";
import { EFFECT_META } from "../src/effect-meta";

const cat = marketingBuildCatalogue();

describe("catalogue", () => {
  it("holds every effect, preset and the design file, from code only", () => {
    const n = marketingCounts(cat);
    expect(n.effect).toBe(PRESET_NAMES.length
      + MARKETING_OFFERED_EFFECTS.length);
    expect(n.design).toBe(1);
    expect(cat.items.filter((i) => i.source.startsWith("skills/")))
      .toEqual([]);
  });
  it("has a metadata row for every effect and none extra", () => {
    const names = [...PRESET_NAMES, ...MARKETING_EFFECT_NAMES].sort();
    expect(Object.keys(EFFECT_META).sort()).toEqual(names);
  });
  it("gives every item a unique id, title and source", () => {
    expect(new Set(cat.items.map((i) => i.id)).size)
      .toBe(cat.items.length);
    for (const i of cat.items) {
      expect(i.title.length).toBeGreaterThan(0);
      expect(i.source.length).toBeGreaterThan(0);
    }
  });
});
