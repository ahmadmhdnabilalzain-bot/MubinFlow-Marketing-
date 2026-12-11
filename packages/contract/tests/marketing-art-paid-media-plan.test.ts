import { describe, expect, it } from "vitest";
import { MarketingPaidMediaPlan } from "../src/marketing-art-paid-media-plan";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("paid-media-plan");
const two = () => good.body.forecast.scenarios.slice(0, 2);
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingPaidMediaPlan, withPath(good, p, v));
const T = "body.trackingAndAttribution.items.0.testDate";

describe("paid-media-plan", () => {
  it("accepts the pack's example", () => {
    const r = MarketingPaidMediaPlan.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing goal date", "body.objectiveAndBreakEven.goal.date",
      undefined],
    ["a goal date that is words", "body.objectiveAndBreakEven.goal.date",
      "June"],
    ["a missing verdict", "body.objectiveAndBreakEven.verdict", undefined],
    ["a verdict outside the three words",
      "body.objectiveAndBreakEven.verdict.word", "fine"],
    ["a results-needed count that is text",
      "body.objectiveAndBreakEven.resultsNeeded", "95"],
    ["a first return that is text",
      "body.forecast.scenarios.0.firstReturn", "1.31"],
    ["a missing learning volume",
      "body.structure.campaigns.0.learningVolume", undefined],
    ["a ceiling that is a float", "body.objectiveAndBreakEven.ceiling",
      260],
    ["a missing monthly cap", "body.guardrails.monthlyCap", undefined],
    ["a share that is text", "body.platformChoice.platforms.0.sharePercent",
      "60%"],
    ["a share above 100", "body.platformChoice.platforms.0.sharePercent",
      120],
    ["a role outside the four", "body.platformChoice.platforms.0.role",
      "radio"],
    ["a daily budget that is a float", "body.budgetAndPacing.daily", 820],
    ["a campaign without a bid strategy",
      "body.structure.campaigns.0.bidStrategy", undefined],
    ["a retargeting window in words",
      "body.audiences.retargeting.0.windowDays", "30 days"],
    ["a test date that is words", T, "January"],
    ["a scenario outside low, base, high",
      "body.forecast.scenarios.0.scenario", "worst"],
    ["a forecast of two scenarios", "body.forecast.scenarios", two()],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a repeated scenario at the table", () => {
    const rows = [...two(), { ...two()[0] }];
    rows[2].scenario = "low";
    expect(path("body.forecast.scenarios", rows))
      .toBe("body.forecast.scenarios");
  });
});

describe("paid-media-plan: the products it promotes", () => {
  const at = "body.creativeAndOffer.promotedProducts";
  it("names them, or none", () => {
    expect(path(at, ["Infant sleep basket"])).toBe("");
    expect(path(at, undefined)).toBe("");
    expect(path(at, [])).toBe(at);
  });
});
