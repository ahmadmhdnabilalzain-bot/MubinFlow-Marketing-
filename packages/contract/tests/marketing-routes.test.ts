import { describe, expect, it } from "vitest";
import { MARKETING_ROUTES, MARKETING_SERVICES } from "../src";

type Route = (typeof MARKETING_ROUTES)[number];
const route = (id: string) =>
  MARKETING_ROUTES.find((r) => r.id === id) as Route;
const always = MARKETING_SERVICES.find((s) => s.id === "always")!
  .artifacts as readonly string[];

describe("routes", () => {
  it("has the ten routes, once each", () => {
    expect(MARKETING_ROUTES.map((r) => r.id).sort()).toEqual([
      "all-in-one", "all-in-one-plus-rework", "campaigns", "content",
      "logo", "marketing", "profile", "scheduling", "ugc", "website",
    ]);
  });
  it("the marketing route is open and skips nothing", () => {
    expect(route("marketing").available).toBe(true);
    expect(route("marketing").skips).toEqual([]);
  });
  it("the logo route sells two revision rounds and skips no marketing "
    + "strategy step it needs", () => {
    const logo = route("logo");
    expect(logo.rounds).toBe(2);
    expect(logo.services).toContain("standalone");
    expect(logo.skips).toContain("marketing-strategy");
    expect(logo.skips).not.toContain("design-deliverable");
  });
  it("skips and conditions are always documents", () => {
    for (const r of MARKETING_ROUTES) {
      for (const a of [...r.skips, ...r.conditional]) {
        expect(always, `${r.id}: ${a}`).toContain(a);
      }
    }
  });
  it("a route not yet built is not available", () => {
    expect(route("website").available).toBe(false);
    expect(route("profile").available).toBe(false);
  });
});
