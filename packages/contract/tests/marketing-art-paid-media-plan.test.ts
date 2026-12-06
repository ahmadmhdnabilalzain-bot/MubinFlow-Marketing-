import { describe, expect, it } from "vitest";
import { MarketingPaidMediaPlan } from "../src/marketing-art-paid-media-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("paid-media-plan");
const two = () => good.body.forecast.scenarios.slice(0, 2);
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingPaidMediaPlan, withPath(good, p, v));

describe("paid-media-plan", () => {
  it("accepts the pack's example", () => {
    const r = MarketingPaidMediaPlan.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing goal", "body.objectiveAndBreakEven.goal", undefined],
    ["a goal date that is words", "body.objectiveAndBreakEven.goal.date",
      "June"],
    ["a missing monthly cap", "body.guardrails.monthlyCap", undefined],
    ["a share that is text", "body.platformChoice.platforms.0.sharePercent",
      "60%"],
    ["a structure row without a bid strategy",
      "body.structure.0.bidStrategy", undefined],
    ["a share above 100", "body.platformChoice.platforms.0.sharePercent",
      120],
    ["a daily budget that is a float", "body.budgetAndPacing.daily", 820],
    ["a retargeting window in words",
      "body.audiences.retargeting.0.windowDays", "30 days"],
    ["a test date that is words",
      "body.trackingAndAttribution.items.0.testDate",
      "January"],
    ["a scenario outside low, base, high",
      "body.forecast.scenarios.0.scenario", "worst"],
    ["a forecast of two scenarios", "body.forecast.scenarios", two()],
    ["a forecast with a repeated scenario", "body.forecast.scenarios",
      [...two(), { ...two()[0], cost: "357.00" }]],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
});
