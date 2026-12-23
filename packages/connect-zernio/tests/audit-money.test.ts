// An approval with a missing amount approves nothing, one Story is one
// Story, and a campaign's total covers its whole life.
import { describe, expect, it } from "vitest";
import {
  campaignFault, campaignTotalRequest, postRequest,
  type CampaignApproval, type CampaignPlan, type LinkedAccount,
} from "../src";

const A: LinkedAccount[] = [{ accountId: "ad1", platform: "meta-ads",
  username: "bakery ads", profileId: "p1", ads: true }];
const PLAN: CampaignPlan = { id: "c1", adAccountId: "ad1", objective:
  "engagement", postId: "post-1", dailyAed: 50, days: 7,
startDate: "2026-12-22", sendsTo: "https://bakery.example/menu" };
const OK: CampaignApproval = { campaignId: "c1", adAccountId: "ad1",
  dailyAed: 50, totalAed: 350, by: "Mariam", at: "2026-12-21T09:00:00Z",
  how: "client-signed-in" };

describe("the approved amounts", () => {
  it.each([["totalAed", undefined], ["totalAed", NaN],
    ["dailyAed", undefined], ["dailyAed", NaN],
    ["totalAed", "350"]])("must be a number: %s %j", (field, value) => {
    const a = { ...OK, [field as string]: value } as CampaignApproval;
    expect(campaignFault(PLAN, a, A)).not.toBeNull();
  });
  it("the plan's daily amount must be finite", () => {
    expect(campaignFault({ ...PLAN, dailyAed: Infinity },
      { ...OK, dailyAed: Infinity, totalAed: Infinity }, A)).not.toBeNull();
  });
});

describe("a post that is itself a Story", () => {
  it("is listed once", () => {
    const body = JSON.parse(postRequest("k", { content: "x",
      idempotencyKey: "k1", alsoStory: true, publishNow: true,
      platforms: [{ platform: "instagram", accountId: "a",
        contentType: "story" }], mediaItems: [{ type: "image",
        url: "https://cdn.fake/m" }] }).body!);
    expect(body.platforms).toHaveLength(1);
    expect(body.platforms[0].platformOptions.contentType).toBe("story");
  });
});

describe("a campaign's total so far", () => {
  it("asks for the longest range taken, not the last 90 days", () => {
    const u = new URL(campaignTotalRequest("k", "123", "2026-12-23").url);
    expect(u.searchParams.get("fromDate")).toBe("2024-12-24");
  });
});
