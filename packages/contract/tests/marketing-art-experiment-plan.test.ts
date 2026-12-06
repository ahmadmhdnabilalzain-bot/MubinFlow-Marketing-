import { describe, expect, it } from "vitest";
import { MarketingExperimentPlan } from "../src/marketing-art-experiment-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("experiment-plan");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingExperimentPlan, withPath(good, p, v));

describe("experiment-plan", () => {
  it("accepts the pack's example", () => {
    const r = MarketingExperimentPlan.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing hypothesis", "body.hypothesis", undefined],
    ["a baseline that is text",
      "body.sampleAndDuration.baseline.ratePercent", "2.4%"],
    ["one guardrail only", "body.metrics.guardrails",
      [{ metric: "revenue per session", harmThreshold: "3%" }]],
    ["a test owner that is no agent", "body.test.owner", "robot"],
    ["a read-out that is empty", "body.readOut.result", ""],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a hold without dates, at its path", () => {
    expect(path("body.design.holds.0.to", undefined))
      .toBe("body.design.holds.0.to");
  });
  it("rejects a split of one arm, at the list", () => {
    expect(path("body.design.split.percents", [100]))
      .toBe("body.design.split.percents");
  });

  describe("weeks rounded up from sample and traffic", () => {
    const at = "body.sampleAndDuration.traffic.weeks";
    it("rejects fewer weeks than the arithmetic needs", () => {
      expect(path(at, 2)).toBe(at);
    });
    it("rejects fewer than two weeks", () => {
      expect(path(at, 1)).toBe(at);
    });
    it("rejects an uneven split that needs more weeks", () => {
      const bad = withPath(good, "body.design.split.percents", [90, 10]);
      expect(firstIssuePath(MarketingExperimentPlan, bad)).toBe(at);
    });
    it("accepts more weeks than needed", () => {
      expect(path(at, 4)).toBe("");
    });
  });
});
