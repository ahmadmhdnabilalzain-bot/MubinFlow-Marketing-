import { describe, expect, it } from "vitest";
import { MarketingStrategy } from "../src/marketing-art-marketing-strategy";
import { loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("marketing-strategy");

describe("marketing-strategy", () => {
  it("accepts the pack's example", () => {
    const r = MarketingStrategy.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing KPI tree", "body.objectives.kpis", undefined],
    ["a scenario cost that is not Money",
      "body.budgetForecast.scenarios.0.costPerResult", "263"],
    ["a review by a non-reviewer", "envelope.reviews",
      [{ by: "copywriter", verdict: "agree", date: "2026-12-08" }]],
  ])("rejects %s", (_n, path, value) => {
    expect(MarketingStrategy.safeParse(withPath(good, path, value))
      .success).toBe(false);
  });

  it("rejects a sign-off by the wrong agent", () => {
    const signed = withPath(good, "envelope.status", "signed-off");
    const bad = withPath(signed, "envelope.signOff",
      { by: "creative-director", date: "2026-12-08" });
    expect(MarketingStrategy.safeParse(bad).success).toBe(false);
  });
});
