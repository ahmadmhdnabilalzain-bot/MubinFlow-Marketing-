// The route table: dated rows from the price modules, cheapest first.
import { describe, expect, it } from "vitest";
import { cheapestRoute, routeTable } from "../src/route-table";

describe("routeTable", () => {
  it("gives every row a price, a unit and the day it was read", () => {
    for (const r of routeTable()) {
      expect(r.micros, r.row).toBeGreaterThan(0);
      expect(r.readAt, r.row).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(r.unit, r.row).not.toBe("");
    }
  });
});

describe("cheapestRoute", () => {
  it("picks the cheaper route to Happy Wan and marks the floor", () => {
    const c = cheapestRoute("film-from-words", "Happy Wan");
    expect(c?.best.route).toBe("higgsfield");
    expect(c?.best.micros).toBe(50_000);
    expect(c?.ranked).toHaveLength(2);
    expect(c?.warnings[0]).toContain("floor");
  });
  it("flags a host estimate above the dated list price", () => {
    const c = cheapestRoute("film-from-still", "Seedance 2.5",
      { "bytedance/seedance-2.5/image-to-video": 1_164_000 });
    expect(c?.best.route).toBe("higgsfield");
    expect(c?.warnings.join(" ")).toContain("above the list price");
  });
  it("is silent when the estimate is at or under the list price", () => {
    const c = cheapestRoute("film-from-words", "Kling 3.0 Pro",
      { "fal-ai/kling-video/v3/pro/text-to-video": 168_000 });
    expect(c?.warnings).toEqual([]);
  });
  it("returns nothing for an unknown model", () => {
    expect(cheapestRoute("film-from-words", "Nope")).toBeUndefined();
  });
});
