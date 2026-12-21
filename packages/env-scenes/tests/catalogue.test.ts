import { describe, expect, it } from "vitest";
import { CATALOGUE, families, pick } from "../src/catalogue";
import { FAMILY_IDS, FINISH_IDS, RIG_IDS } from "../src/types";

describe("scene catalogue", () => {
  it("lists every world, rig and finish once", () => {
    expect(CATALOGUE.length).toBe(FAMILY_IDS.length + RIG_IDS.length
      + FINISH_IDS.length);
    expect(new Set(CATALOGUE.map((e) => e.id)).size).toBe(CATALOGUE.length);
    expect(families()).toEqual(["finish", "lighting", "world"]);
    for (const e of CATALOGUE) {
      expect(e.summary.length).toBeGreaterThan(10);
      expect(e.mood.length).toBeGreaterThan(0);
    }
  });
  it("picks by family and mood", () => {
    expect(pick({ family: "world" }).length).toBe(FAMILY_IDS.length);
    expect(pick({ family: "world", mood: "precise" }).map((e) => e.id))
      .toEqual(["world.skyline", "world.studio"]);
    expect(pick({ mood: "bold" }).length).toBeGreaterThan(3);
    expect(pick().length).toBe(CATALOGUE.length);
    expect(pick({ family: "none" })).toEqual([]);
  });
});
