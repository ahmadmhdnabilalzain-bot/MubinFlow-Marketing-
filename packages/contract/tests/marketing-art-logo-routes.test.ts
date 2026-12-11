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
    ["four routes", "body.routes", Array(4).fill(good.body.routes[0])],
    ["a colour that is not hex", "body.routes.0.colours.hex.0", "brown"],
    ["a mark on its ground under 4.5", "body.routes.0.colours.contrastRatio",
      3.9],
    ["a chosen route that does not exist", "body.choice.chosen", "Moon"],
    ["one mock-up", "body.routes.0.mockups", ["Sign"]],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("every route is tested at every set size", () => {
    const sizes = good.body.routes[0].sizeTests.slice(1);
    expect(path("body.routes.0.sizeTests", sizes))
      .toBe("body.routes.0.sizeTests");
  });
  it("route names differ", () => {
    expect(path("body.routes.1.name", good.body.routes[0].name))
      .toBe("body.routes");
  });
});
