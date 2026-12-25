// Every recipe is data: check it without a browser.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MARKETING_FAMILIES, MARKETING_MODELS, MARKETING_POSES,
  marketingBuild, marketingModel } from "../src/index";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  "../../..");
const rows = ["d", "d2", "d3"].flatMap((p) => JSON.parse(readFileSync(
  path.join(root, "org/horizonx-catalogue", `${p}.json`), "utf8")) as
  { url: string; gap?: { unit: string }; ours?: string[] }[])
  .filter((r) => r.url.includes("/mockups/"));

// signs and stages are no part of the five services (5di): never made
const SIGNS = ["billboard", "signboard", "banner", "stage"];

describe("the mockup list", () => {
  it("has every reference mockup page we make, by its slug", () => {
    const want = rows.map((r) => r.url.split("/").pop()!
      .replace(/-mockup$/, ""));
    expect(want.length).toBe(46);
    const have = new Set(MARKETING_MODELS.map((m) => m.id));
    expect(want.filter((id) => !have.has(id)).sort())
      .toEqual([...SIGNS].sort());
  });
  it("has unique ids, known families, real poses", () => {
    const ids = MARKETING_MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of MARKETING_MODELS) {
      expect(MARKETING_FAMILIES).toContain(m.family);
      expect(m.poses.length).toBeGreaterThan(0);
      for (const p of m.poses) expect(MARKETING_POSES[p]).toBeDefined();
      expect(m.aspect).toBeGreaterThan(0);
    }
  });
  it("throws for an unknown id", () => {
    expect(() => marketingModel("nope")).toThrow(/no mockup called/);
  });
});

describe.each(MARKETING_MODELS.map((m) => [m.id, m] as const))(
  "%s", (_id, m) => {
    it("holds a face for the design", () => {
      expect(m.parts.some((p) => p.art)).toBe(true);
    });
    it("builds to a finite, fitted size", () => {
      const b = marketingBuild(m);
      for (const v of [b.size.x, b.size.y, b.size.z, b.radius]) {
        expect(Number.isFinite(v)).toBe(true);
        expect(v).toBeGreaterThan(0.05);
      }
      expect(Math.max(b.size.x, b.size.y, b.size.z)).toBeCloseTo(10, 3);
    });
    it("puts every part in a group it declares", () => {
      for (const p of m.parts) {
        if (p.group) expect(m.groups[p.group]).toBeDefined();
      }
    });
  });
