// The account's best hours from its own results (LEDGER 4wm): a
// platform with fewer than 20 posts keeps its starting hours.
import { describe, expect, it } from "vitest";
import {
  analyticsPostsRequest, bestHours, MIN_INSIGHT_POSTS, readInsightPosts,
  type InsightPost,
} from "../src";

const at = (day: number, gulfHour: number) => new Date(Date.UTC(2026, 10,
  day, gulfHour - 4)).toISOString();
const post = (platform: string, day: number, h: number, e: number):
InsightPost => ({ platform, publishedAt: at(day, h), engagements: e,
  reach: 100 });

describe("best hours", () => {
  const many = Array.from({ length: 24 }, (_x, i) => post("instagram",
    1 + (i % 12), i % 2 === 0 ? 20 : i % 3 === 0 ? 13 : 9,
    i % 2 === 0 ? 9 : i % 3 === 0 ? 5 : 1));
  it("takes the two hours with the best results per reach", () => {
    expect(bestHours(many)).toEqual({ instagram: ["20:00", "13:00"] });
  });
  it("planted: fewer than 20 posts gives no hours", () => {
    expect(MIN_INSIGHT_POSTS).toBe(20);
    expect(bestHours(many.slice(0, 19))).toEqual({});
  });
  it("planted: an hour with one post is never a best hour", () => {
    const rows = [...many, post("instagram", 20, 22, 99)];
    expect(bestHours(rows).instagram).not.toContain("22:00");
  });
  it("a platform is judged on its own posts", () => {
    const mixed = [...many, ...many.slice(0, 5).map((p) => ({ ...p,
      platform: "tiktok" }))];
    expect(Object.keys(bestHours(mixed))).toEqual(["instagram"]);
  });
  it("reads a reply, dropping rows it cannot read", () => {
    // the shape of docs.zernio.com/v2 `GET /v2/metrics/posts` (example
    // row of openapi-v2.yaml, read 2026-12-21): `data[]`, `metrics`
    const rows = readInsightPosts({ data: [{ postId: "65f1c0a9e2b5af0012ab34cd",
      platform: "instagram", publishedAt: "2026-11-02T16:00:00Z",
      metrics: { engagement: 5, reach: 50 } },
    { platform: 4 }, { platform: "x", publishedAt: "never" }] });
    expect(rows).toEqual([{ platform: "instagram", publishedAt:
      "2026-11-02T16:00:00.000Z", engagements: 5, reach: 50 }]);
    const u = new URL(analyticsPostsRequest("k", { profileId: "p",
      from: "a", to: "b" }).url);
    expect(u.pathname).toBe("/v2/metrics/posts");
    expect(u.searchParams.get("profileId")).toBe("p");
  });
});
