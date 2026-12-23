// The account's best hours from Zernio's own best-time slots (LEDGER
// 4wm): a platform with fewer than 20 posts keeps its starting hours.
// The request and the reply follow docs.zernio.com/analytics/
// get-best-time-to-post.md (read 2026-12-21); no live call is made.
import { describe, expect, it } from "vitest";
import {
  bestHours, bestTimeRequest, createZernio, fakeZernio, MIN_INSIGHT_POSTS,
  readBestSlots, type BestSlot,
} from "../src";

// weekday 0 is Monday; the hour is UTC (Gulf is four hours on)
const slot = (hour: number, avg: number, n: number): BestSlot =>
  ({ day_of_week: 1, hour, avg_engagement: avg, post_count: n });
const SLOTS = [slot(16, 9, 8), slot(9, 5, 6), slot(5, 1, 6),
  slot(2, 4, 1)];

describe("best hours", () => {
  it("takes the two best Gulf hours by mean engagement", () => {
    // 16 UTC = 20:00 Gulf, 9 UTC = 13:00 Gulf
    expect(bestHours(SLOTS)).toEqual(["20:00", "13:00"]);
  });
  it("planted: fewer than 20 posts gives no hours", () => {
    expect(MIN_INSIGHT_POSTS).toBe(20);
    expect(bestHours([slot(16, 9, 8), slot(9, 5, 6)])).toEqual([]);
  });
  it("planted: an hour with one post is never a best hour", () => {
    expect(bestHours([...SLOTS, slot(22, 99, 1)])).not.toContain("02:00");
  });
  it("weights the same Gulf hour across weekdays by posts", () => {
    const two = [...SLOTS, { ...slot(16, 1, 20), day_of_week: 3 }];
    expect(bestHours(two)[0]).not.toBe("20:00");
  });
  it("reads a reply, dropping rows it cannot read", () => {
    // v2 `PostMetricSlot`: dayOfWeek 1 is Monday, metrics summed
    const rows = readBestSlots({ data: [{ dayOfWeek: 1, hour: 7,
      postCount: 2, metrics: { engagement: 6 } }, { hour: 30 }, "x",
    { dayOfWeek: 8, hour: 1, postCount: 1, metrics: {} }] });
    expect(rows).toEqual([{ day_of_week: 0, hour: 7, avg_engagement: 3,
      post_count: 2 }]);
  });
  it("asks the v2 posts metrics grouped by weekday and hour", () => {
    const r = bestTimeRequest("k", { profileId: "p1", platform: "tiktok" });
    const u = new URL(r.url);
    expect(u.origin + u.pathname).toBe(
      "https://api.zernio.com/v2/metrics/posts");
    expect(u.searchParams.get("groupBy")).toBe("dayOfWeek,hour");
    expect(u.searchParams.get("platform")).toBe("tiktok");
    expect(r.headers["authorization"] ?? r.headers["Authorization"])
      .toMatch(/Bearer k/);
  });
  it("reads the stub's slots through the client", async () => {
    const f = fakeZernio([]);
    f.bestTime.set("instagram", SLOTS);
    const z = createZernio({ apiKey: "k", http: f.http });
    expect(await z.bestTime({ profileId: "p", platform: "instagram" }))
      .toHaveLength(4);
    expect(await z.bestTime({ profileId: "p", platform: "x" })).toEqual([]);
  });
});
