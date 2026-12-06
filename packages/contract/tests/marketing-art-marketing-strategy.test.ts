import { describe, expect, it } from "vitest";
import { MarketingStrategy } from "../src/marketing-art-marketing-strategy";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("marketing-strategy");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingStrategy, withPath(good, p, v));

describe("marketing-strategy", () => {
  it("accepts the pack's example", () => {
    const r = MarketingStrategy.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing KPI tree", "body.objectives.kpis", undefined],
    ["a scenario cost that is not Money",
      "body.budgetForecast.scenarios.0.costPerResult", "263"],
    ["a percent over 100",
      "body.objectives.kpis.3.baseline.value", 172],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });

  it("rejects a review by a non-reviewer, at its path", () => {
    const review = { by: "copywriter", verdict: "agree",
      date: "2026-12-08" };
    expect(path("envelope.reviews", [review]))
      .toBe("envelope.reviews.0.by");
  });

  it("rejects a sign-off by the wrong agent, at its path", () => {
    const signed = withPath(good, "envelope.status", "signed-off");
    const bad = withPath(signed, "envelope.signOff",
      { by: "creative-director", date: "2026-12-08" });
    expect(firstIssuePath(MarketingStrategy, bad))
      .toBe("envelope.signOff.by");
  });

  describe("three scenarios", () => {
    const scenarios = good.body.budgetForecast.scenarios;
    it.each([[1], [2], [4]])("rejects %i, at the list", (n) => {
      const list = Array.from({ length: n },
        (_x, i) => scenarios[i % 3]);
      expect(path("body.budgetForecast.scenarios", list))
        .toBe("body.budgetForecast.scenarios");
    });
    it("accepts three", () => {
      expect(path("body.budgetForecast.scenarios", scenarios)).toBe("");
    });
  });

  describe("three to five actions", () => {
    const actions = good.body.pageOne.actions;
    const make = (n: number) =>
      Array.from({ length: n }, (_x, i) => actions[i % actions.length]);
    it.each([[0], [2], [6]])("rejects %i, at the list", (n) => {
      expect(path("body.pageOne.actions", make(n)))
        .toBe("body.pageOne.actions");
    });
    it.each([[3], [5]])("accepts %i", (n) => {
      expect(path("body.pageOne.actions", make(n))).toBe("");
    });
  });
});
