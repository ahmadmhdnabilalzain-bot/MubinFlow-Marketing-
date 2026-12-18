// The eight galleries the floor judge sees (w-ui-floor): every
// component is in exactly one, and no gallery names one that is gone.
import { describe, expect, it } from "vitest";
import { MARKETING_SPECS, MARKETING_UI_FAMILIES } from "../src";

describe("the floor families", () => {
  const ids = MARKETING_SPECS.map((s) => s.id);
  const listed = Object.values(MARKETING_UI_FAMILIES).flat();
  it("hold every component exactly once", () => {
    for (const id of ids) {
      expect(listed.filter((x) => x === id), id).toHaveLength(1);
    }
  });
  it("name no component that does not exist", () => {
    for (const id of listed) expect(ids, id).toContain(id);
  });
  it("are eight, none empty", () => {
    expect(Object.keys(MARKETING_UI_FAMILIES)).toHaveLength(8);
    for (const [k, v] of Object.entries(MARKETING_UI_FAMILIES)) {
      expect(v.length, k).toBeGreaterThan(0);
    }
  });
});
