import { describe, expect, it } from "vitest";
import {
  campaignFault, campaignRequest, change, createZernio, fakeZernio,
  freeInstants, instantsAfter, LABEL_FIELDS, monitorAction, periodBefore,
  periodRange, postRequest, readAccounts, sendsAiLabel, setSlotsRequest,
  STARTING_SLOTS, targetFault, totalOf,
  type CampaignApproval, type CampaignPlan, type LinkedAccount,
} from "../src";

const A: LinkedAccount[] = [
  { accountId: "ig1", platform: "instagram", username: "bakery",
    profileId: "p1", ads: false },
  { accountId: "ad1", platform: "meta-ads", username: "bakery ads",
    profileId: "p1", ads: true },
  { accountId: "ig2", platform: "instagram", username: "other",
    profileId: "p2", ads: false }];
const AGENCY = ["ours1"];

describe("only the client's own accounts", () => {
  it("passes the client's own account", () => {
    expect(targetFault([{ platform: "instagram", accountId: "ig1" }], A,
      "p1", AGENCY)).toBeNull();
  });
  it("planted: an account of the agency is refused", () => {
    expect(targetFault([{ platform: "instagram", accountId: "ours1" }], A,
      "p1", AGENCY)).toMatch(/agency/);
  });
  it("planted: another client's account and a wrong platform", () => {
    expect(targetFault([{ platform: "instagram", accountId: "ig2" }], A,
      "p1")).toMatch(/another profile/);
    expect(targetFault([{ platform: "tiktok", accountId: "ig1" }], A,
      "p1")).toMatch(/not a tiktok/);
    expect(targetFault([{ platform: "instagram", accountId: "zz" }], A,
      "p1")).toMatch(/not linked/);
  });
  it("reads a listing and drops a row with no id", () => {
    expect(readAccounts({ accounts: [{ id: "a", platform: "X" }, {}] }))
      .toHaveLength(1);
    expect(readAccounts(null)).toEqual([]);
  });
});

describe("the calendar in Gulf time", () => {
  const from = new Date("2026-12-20T10:00:00Z"); // Sunday 14:00 Gulf
  it("gives the next evening slot as 19:30 Gulf, in order", () => {
    const [a, b] = instantsAfter(STARTING_SLOTS, from, 2);
    expect(a!.toISOString()).toBe("2026-12-21T08:30:00.000Z"); // Mon 12:30
    expect(b!.toISOString()).toBe("2026-12-21T15:30:00.000Z"); // 19:30
  });
  it("never gives the past and leaves a taken slot alone", () => {
    const taken = [new Date("2026-12-21T08:30:00Z")];
    const out = freeInstants(STARTING_SLOTS, from, 2, taken);
    expect(out.every((d) => d > from)).toBe(true);
    expect(out.map((d) => d.toISOString())).not.toContain(
      "2026-12-21T08:30:00.000Z");
  });
  it("planted: a bad slot is refused before it is sent", () => {
    expect(() => setSlotsRequest("k", { profileId: "p1", name: "q",
      slots: [{ dayOfWeek: 9, time: "19:30" }] })).toThrow(/0 to 6/);
    expect(() => setSlotsRequest("k", { profileId: "p1", name: "q",
      slots: [{ dayOfWeek: 1, time: "7:30pm" }] })).toThrow(/24-hour/);
  });
});

const PLAN: CampaignPlan = { id: "c1", adAccountId: "ad1", objective:
  "engagement", postId: "post-1", dailyAed: 50, days: 7,
startDate: "2026-12-22", sendsTo: "https://bakery.example/menu" };
const OK: CampaignApproval = { campaignId: "c1", adAccountId: "ad1",
  dailyAed: 50, totalAed: 350, by: "Mariam", at: "2026-12-21T09:00:00Z",
  how: "client-signed-in" };

describe("a campaign is the client's, as approved", () => {
  it("passes the approved plan", () => {
    expect(totalOf(PLAN)).toBe(350);
    expect(campaignFault(PLAN, OK, A, AGENCY)).toBeNull();
  });
  it("planted: no approval, silence, another account, more money",
    () => {
      expect(campaignFault(PLAN, undefined, A)).toMatch(/not approved/);
      expect(campaignFault(PLAN, { ...OK, how: "silence" }, A))
        .toMatch(/silence/);
      expect(campaignFault({ ...PLAN, adAccountId: "ours1" }, OK, A,
        AGENCY)).toMatch(/agency/);
      expect(campaignFault({ ...PLAN, adAccountId: "zz" }, OK, A))
        .toMatch(/not one the client linked/);
      expect(campaignFault({ ...PLAN, dailyAed: 80 }, OK, A))
        .toMatch(/more than the client approved/);
      expect(campaignFault({ ...PLAN, days: 10 }, OK, A))
        .toMatch(/more than the client approved/);
      expect(campaignFault(PLAN, { ...OK, campaignId: "c9" }, A))
        .toMatch(/another campaign/);
    });
  it("sends nothing when the plan is refused", async () => {
    const f = fakeZernio(A);
    const z = createZernio({ apiKey: "k", http: f.http,
      now: () => "2026-12-20T00:00:00Z" });
    await expect(z.startCampaign({ ...PLAN, dailyAed: 80 }, OK, A))
      .rejects.toThrow(/refused/);
    expect(f.calls).toHaveLength(0);
    expect(() => campaignRequest("k", PLAN, undefined, A))
      .toThrow(/approv/);
  });
  it("pauses at the approved total and warns at 80 per cent", () => {
    expect(monitorAction(100, OK)).toBe("ok");
    expect(monitorAction(280, OK)).toBe("warn");
    expect(monitorAction(350, OK)).toBe("pause");
  });
});

describe("the fake address and the figures", () => {
  it("lists only the client's profile and replays a key as 200", async () => {
    const f = fakeZernio(A);
    const z = createZernio({ apiKey: "k", http: f.http,
      now: () => "2026-12-20T00:00:00Z" });
    expect((await z.accounts("p1")).map((a) => a.accountId))
      .toEqual(["ig1", "ad1"]);
    const post = { content: "Fresh bread", idempotencyKey: "k1",
      platforms: [{ platform: "instagram", accountId: "ig1" }],
      mediaItems: [{ type: "image" as const, url: "https://cdn.fake/m1" }],
      scheduledFor: "2026-12-21T15:30:00Z",
      approval: { at: "2026-12-20T09:00:00Z" } };
    expect((await z.post(post)).outcome).toBe("posted");
    expect((await z.post(post)).outcome).toBe("posted");
    expect(f.posts.size).toBe(1);
  });
  it("figures: change is null when nothing came before", () => {
    const z = { posts: 0, reach: 0, impressions: 0, engagements: 0,
      clicks: 0, followers: 0 };
    expect(change(z, { ...z, reach: 5 }).reach).toBeNull();
    expect(change({ ...z, reach: 100 }, { ...z, reach: 150 }).reach)
      .toBe(50);
    expect(periodRange("2026-12-01", 30)).toEqual({ from: "2026-12-01",
      to: "2025-12-30".replace("2025", "2026") });
    expect(periodBefore("2026-12-01", 30)).toBe("2026-11-01");
  });
});

describe("the AI label is sent at creation, where the platform takes one",
  () => {
    const entry = (platform: string, ai?: boolean) => JSON.parse(
      postRequest("k", { content: "x", idempotencyKey: "k1",
        platforms: [{ platform, accountId: "a" }],
        scheduledFor: "2026-12-22T15:30:00Z",
        ...(ai === undefined ? {} : { aiGenerated: ai }) }).body!)
      .platforms[0];
    it("labels instagram, facebook, tiktok and youtube when AI-made", () => {
      expect(entry("instagram", true).platformOptions)
        .toEqual({ isAiGenerated: true });
      expect(entry("facebook", true).platformOptions)
        .toEqual({ isAiGenerated: true });
      expect(entry("tiktok", true).platformOptions)
        .toEqual({ videoMadeWithAi: true });
      expect(entry("youtube", true).platformOptions)
        .toEqual({ containsSyntheticMedia: true });
    });
    it("planted: no label when the post is not AI-made, none invented",
      () => {
        expect(entry("tiktok", false).platformOptions).toBeUndefined();
        expect(entry("tiktok").platformOptions).toBeUndefined();
        expect(entry("snapchat", true).platformOptions)
          .toBeUndefined(); // no field: never claimed as labelled
        expect(sendsAiLabel("snapchat")).toBe(false);
        expect(sendsAiLabel("tiktok")).toBe(true);
      });
    it("says which field names are not yet read in the live reference",
      () => {
        expect(LABEL_FIELDS.instagram!.verified).toBe(true);
        expect(LABEL_FIELDS.tiktok!.verified).toBe(true);
        expect(LABEL_FIELDS.youtube!.verified).toBe(true);
      });
  });

describe("every piece is also a Story where the platform has them", () => {
  const body = (platform: string, items: number, alsoStory = true) =>
    JSON.parse(postRequest("k", { content: "x", idempotencyKey: "k1",
      alsoStory, scheduledFor: "2026-12-22T15:30:00Z",
      platforms: [{ platform, accountId: "a", customContent: "cap" }],
      mediaItems: Array.from({ length: items }, (_, n) => ({ type:
        "image" as const, url: `https://cdn.fake/m${n}` })) }).body!);
  it("lists the account twice: the feed post, then the Story", () => {
    const p = body("instagram", 1).platforms;
    expect(p).toHaveLength(2);
    expect(p[0].platformOptions?.contentType).toBeUndefined();
    expect(p[1].platformOptions.contentType).toBe("story");
    expect(p[1].contentType).toBeUndefined(); // v2: not beside the entry
    expect(p[1].customContent).toBeUndefined(); // no caption on a Story
    expect(body("facebook", 1).platforms).toHaveLength(2);
  });
  it("a carousel's Story carries its first item only", () => {
    const p = body("instagram", 3).platforms;
    expect(p[0].customMedia).toBeUndefined();
    expect(p[1].customMedia).toEqual([{ type: "image", url:
      "https://cdn.fake/m0" }]);
  });
  it("planted: no Story where there are none, or no media, or not asked",
    () => {
      expect(body("tiktok", 1).platforms).toHaveLength(1);
      expect(body("linkedin", 1).platforms).toHaveLength(1);
      expect(body("instagram", 0).platforms).toHaveLength(1);
      expect(body("instagram", 1, false).platforms).toHaveLength(1);
    });
  it("the AI label goes on the Story entry too", () => {
    const p = JSON.parse(postRequest("k", { content: "x", idempotencyKey:
      "k1", alsoStory: true, aiGenerated: true, scheduledFor:
      "2026-12-22T15:30:00Z", platforms: [{ platform: "instagram",
        accountId: "a" }], mediaItems: [{ type: "image", url:
        "https://cdn.fake/m0" }] }).body!).platforms;
    expect(p.map((e: { platformOptions: unknown }) =>
      e.platformOptions)).toEqual([{ isAiGenerated: true },
      { isAiGenerated: true, contentType: "story" }]);
  });
});
