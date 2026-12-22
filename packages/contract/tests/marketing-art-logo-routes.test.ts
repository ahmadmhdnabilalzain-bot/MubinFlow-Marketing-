import { describe, expect, it } from "vitest";
import { MarketingLogoRoutes } from "../src/marketing-art-logo-routes";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("logo-routes");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingLogoRoutes, withPath(good, p, v));

describe("logo-routes", () => {
  it("accepts the pack's example", () => {
    const r = MarketingLogoRoutes.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["one route", "body.routes", [good.body.routes[0]]],
    ["three routes shown", "body.routes",
      [...good.body.routes, good.body.routes[0]]],
    ["a dropped mark that is shown", "body.built.dropped", "Tamar stamp"],
    ["a colour that is not hex", "body.routes.0.colours.hex.0", "brown"],
    ["a mark on its ground under 4.5", "body.routes.0.colours.contrastRatio",
      3.9],
    ["a chosen route that does not exist", "body.choice.chosen", "Moon"],
    ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it.each([
    ["one mock-up", "body.routes.0.mockups", ["Sign"]],
  ])("takes %s: no limit (4za)", (_n, p, value) => {
    expect(path(p, value)).toBe("");
  });
  it("a view of the test sheet is required", () => {
    expect(path("body.routes.0.views.blurred", undefined))
      .toBe("body.routes.0.views.blurred");
  });
  it("every route is tested at every set size", () => {
    const sizes = good.body.routes[0].sizeTests.slice(1);
    expect(path("body.routes.0.sizeTests", sizes))
      .toBe("body.routes.0.sizeTests");
  });
  it("a shown route must have been built", () => {
    const names = ["Date and loaf", "Moon", "Oven arch"];
    expect(path("body.built.names", names)).toBe("body.routes");
  });
  it("route names differ", () => {
    expect(path("body.routes.1.name", good.body.routes[0].name))
      .toBe("body.routes");
  });

  it("takes a fourth built mark (rule 4za)", () => {
    expect(path("body.built.names", [...good.body.built.names, "Oven"]))
      .toBe("");
  });
});
