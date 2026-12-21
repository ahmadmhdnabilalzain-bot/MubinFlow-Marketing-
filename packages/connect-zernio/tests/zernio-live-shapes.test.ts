// The shapes Zernio's v2 answered to live GETs on 2026-12-21 (a profile
// with Instagram, LinkedIn and YouTube), with every id and figure made
// up: only the keys and types are the live ones. Read-only calls.
import { describe, expect, it } from "vitest";
import {
  analyticsRequest, bestTimeRequest, readAccounts, readAdAccounts,
  readBestSlots, readCampaignDay, readCampaignTotal, readTotals,
} from "../src";

const LIVE_ACCOUNTS = { data: [{ id: "acc-1", platform: "instagram",
  profileId: "prof-1", platformUserId: "u1", username: "name",
  displayName: "Name", status: "connected", platformStatus: "active",
  isActive: true, isEnabled: true, needsReconnection: false,
  followersCount: 10, parentAccountId: null, parkedAt: null }],
pagination: { nextCursor: null, hasMore: false } };
// `GET /v2/metrics/accounts?groupBy=none&granularity=total`: followers
// came back `null`, every other figure a whole number
const LIVE_TOTALS = { data: [{ date: "2026-11-01", accountId: null,
  platform: null, profileId: null, username: null, metrics: {
    followers: null, impressions: 100, reach: 80, clicks: 3, engagement: 9,
    postCount: 4 } }], meta: { entity: "accounts", granularity: "total",
  groupBy: "none", stale: false, staleSince: null },
pagination: { nextCursor: null, hasMore: false } };
// `GET /v2/metrics/posts?groupBy=dayOfWeek,hour&metrics=engagement`
const LIVE_SLOTS = { data: [{ dayOfWeek: 1, hour: 6, postCount: 2,
  metrics: { engagement: 8 } }, { dayOfWeek: 7, hour: 8, postCount: 1,
  metrics: { engagement: 3 } }], meta: { entity: "posts" },
pagination: { nextCursor: null, hasMore: false } };
// `GET /v2/metrics/campaigns` for a campaign Zernio has not synced
const LIVE_NOT_SYNCED = { data: [], pagination: { nextCursor: null,
  hasMore: false }, meta: { missingIds: ["123"], backfillPending: false,
  stale: false, staleSince: null } };

describe("what the live v2 answers hold", () => {
  it("accounts: `data` rows with id, platform, profileId, username", () => {
    expect(readAccounts(LIVE_ACCOUNTS)).toEqual([{ accountId: "acc-1",
      platform: "instagram", username: "name", profileId: "prof-1",
      ads: false }]);
  });
  it("account figures: a followers `null` is no figure, not a zero", () => {
    const t = readTotals(LIVE_TOTALS);
    expect(t).toEqual({ posts: 4, reach: 80, impressions: 100,
      engagements: 9, clicks: 3 });
    expect("followers" in t).toBe(false);
    expect(new URL(analyticsRequest("k", { profileId: "p", from: "a",
      to: "b" }).url).searchParams.get("groupBy")).toBe("none");
  });
  it("best times: dayOfWeek 1 to 7 (Monday first), summed engagement",
    () => {
      expect(readBestSlots(LIVE_SLOTS)).toEqual([{ day_of_week: 0,
        hour: 6, avg_engagement: 4, post_count: 2 }, { day_of_week: 6,
        hour: 8, avg_engagement: 3, post_count: 1 }]);
      expect(bestTimeRequest("k", { profileId: "p", platform: "instagram" })
        .url).toContain("groupBy=dayOfWeek%2Chour");
    });
  it("ad accounts: none reached is an empty list, not an error", () => {
    expect(readAdAccounts({ data: [], pagination: { nextCursor: null,
      hasMore: false }, meta: { stale: false, staleSince: null } }))
      .toEqual([]);
  });
  it("a campaign Zernio has not synced reads as no figure, in both reads",
    () => {
      expect(readCampaignDay(LIVE_NOT_SYNCED, "123", "2026-12-01"))
        .toBeNull();
      expect(readCampaignTotal(LIVE_NOT_SYNCED, "123")).toBeNull();
    });
});
