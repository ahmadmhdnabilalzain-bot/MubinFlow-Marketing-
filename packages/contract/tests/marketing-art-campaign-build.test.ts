import { describe, expect, it } from "vitest";
import { MarketingCampaignBuild } from "../src/marketing-art-campaign-build";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("campaign-build");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCampaignBuild, withPath(good, p, v));
const C0 = "body.campaignTable.campaigns.0";

describe("campaign-build", () => {
  it("accepts the pack's example", () => {
    const r = MarketingCampaignBuild.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing time zone", "body.accountSettings.timeZone", undefined],
    ["a currency other than AED", "body.accountSettings.currency", "USD"],
    ["a conversion role outside the two",
      "body.accountSettings.conversions.0.role", "main"],
    ["an allowed cost that is a float", "body.accountSettings.economics"
      + ".allowedCost", 45],
    ["a daily budget that is a float", `${C0}.dailyBudget`, 220],
    ["a daily budget that is text", "body.campaignTable.campaigns.1"
      + ".dailyBudget", "AED 120"],
    ["a status other than paused", `${C0}.statusAtUpload`, "enabled"],
    ["a start date that is words", `${C0}.startDate`, "13 December"],
    ["an end date that is a number", `${C0}.endDate`, 5],
    ["expected conversions that are text", `${C0}.expectedConversions`,
      "149"],
    ["a daily total that does not add up",
      "body.campaignTable.budgetCheck.dailyTotal", "451.00"],
    ["a match type outside the three",
      "body.targetingDetail.keywords.0.matchTypes.0", "wide"],
    ["an ad headline count that is text",
      "body.ads.ads.0.headlines.0.characters", "30"],
    ["a final URL that is words", "body.ads.ads.0.finalUrl", "the page"],
    ["a test date that is words", "body.trackingVerification.0.testDate",
      "9 December"],
    ["a tester who is not an owner", "body.trackingVerification.0.tester",
      7],
    ["a go-live that is words", "body.launchConditions.goLive", "morning"],
    ["a launch check hour that is text",
      "body.launchConditions.checksAtHours.0", "4h"],
    ["a negative gloss that is a number",
      "body.targetingDetail.negatives.8.gloss", 5],
    ["no ads", "body.ads.ads", []],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a review by a non-reviewer", () => {
    const r = [{ by: "copywriter", verdict: "agree", date: "2026-12-11" }];
    expect(path("envelope.reviews", r)).toBe("envelope.reviews.0.by");
  });
});

describe("campaign-build: the products it promotes", () => {
  const at = "body.campaignTable.promotedProducts";
  it("names them, or none", () => {
    expect(path(at, ["Infant sleep basket"])).toBe("");
    expect(path(at, undefined)).toBe("");
    expect(path(at, [])).toBe(at);
  });
});
