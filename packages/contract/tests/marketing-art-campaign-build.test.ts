import { describe, expect, it } from "vitest";
import { MarketingCampaignBuild } from "../src/marketing-art-campaign-build";
import { firstIssuePath, loadFixture, withPath } from "./marketing-fixture";

const good = loadFixture("campaign-build");
const path = (p: string, v: unknown) =>
  firstIssuePath(MarketingCampaignBuild, withPath(good, p, v));

describe("campaign-build", () => {
  it("accepts the pack's example", () => {
    const r = MarketingCampaignBuild.safeParse(good);
    expect(r.success ? [] : r.error.issues).toEqual([]);
  });
  it.each([
    ["a missing time zone", "body.accountSettings.timeZone", undefined],
    ["a currency other than AED", "body.accountSettings.currency", "USD"],
    ["a daily budget that is a float", "body.campaignTable.0.dailyBudget",
      220],
    ["a daily budget that is text", "body.campaignTable.1.dailyBudget",
      "AED 120"],
    ["a test date that is words", "body.trackingVerification.testDate",
      "9 December"],
    ["a tester who is not an owner", "body.trackingVerification.tester",
      "someone"],
    ["a go-live time that is words", "body.launchConditions.goLiveTime",
      "morning"],
    ["a permit line that is a number", "body.policyReview.permits", 12],
    ["no ads", "body.ads", []],
    ["a match type outside the three",
      "body.targetingDetail.keywords.0.matchTypes.0", "wide"],
    ["an ad headline count that is text",
      "body.ads.0.headlines.0.characters", "30"],
    ["a launch check hour that is text",
      "body.launchConditions.checksAtHours.0", "4h"],
    ["a campaign without a status at upload",
      "body.campaignTable.0.statusAtUpload", undefined],
  ])("rejects %s, at its path", (_n, p, value) => {
    expect(path(p, value)).toBe(p);
  });
  it("rejects a review by a non-reviewer", () => {
    const r = [{ by: "copywriter", verdict: "agree", date: "2026-12-11" }];
    expect(path("envelope.reviews", r)).toBe("envelope.reviews.0.by");
  });
});
