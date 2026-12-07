// Results: each day, the totals, each video's figures; a figure the
// platform did not give is shown as not given, never as 0.
import { describe, expect, it } from "vitest";
import {
  at, channels, CLIENT, data, json, link, rig, CHANNEL,
} from "./kit";

const HEAD = ["day", "views", "estimatedMinutesWatched",
  "averageViewDuration", "likes", "comments", "shares",
  "subscribersGained", "subscribersLost"]
  .map((name) => ({ name, columnType: "x", dataType: "x" }));
const span = { platform: "youtube" as const, from: "2026-11-30",
  to: "2026-12-02" };

async function build(rows: unknown[][], stats: object = { viewCount:
  "50", likeCount: "5", commentCount: "2" }) {
  const sent: URL[] = [];
  const r = await rig([data("GET", "channels", (u) => {
    sent.push(u);
    return u.searchParams.get("part") === "statistics"
      ? json(200, { items: [{ statistics: { viewCount: "900",
        hiddenSubscriberCount: true, videoCount: "7" } }] })
      : channels().call(null, { method: "GET", url: u.toString(),
        headers: {} }, u);
  }), at("GET", "youtubeanalytics.googleapis.com", "/v2/reports", (u) => {
    sent.push(u);
    return json(200, { kind: "youtubeAnalytics#resultTable",
      columnHeaders: HEAD, rows });
  }), data("GET", "playlistItems", (u) => { sent.push(u);
    return json(200, { items: [{ snippet: { resourceId: { videoId:
      "vidDemo0001" } } }, { snippet: { resourceId: { videoId:
      "vidOld00002" } } }] }); }),
  data("GET", "videos", (u) => { sent.push(u);
    return json(200, { items: [{ id: "vidDemo0001", snippet: { title:
      "Fresh", publishedAt: "2026-12-01T10:00:00Z" }, statistics: stats,
    contentDetails: { duration: "PT45S" } }, { id: "vidOld00002",
    snippet: { title: "Old", publishedAt: "2025-01-01T10:00:00Z" },
    statistics: {} }] }); })]);
  await link(r);
  return { r, sent };
}

describe("readResults", () => {
  it("gives days, totals and posts inside the days asked", async () => {
    const { r, sent } = await build([
      ["2026-11-30", 10, 20, 30, 1, 0, 2, 3, 1],
      ["2026-12-01", 12, 24, 31, 2, 1, 0, 4, 0]]);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.ok).toBe(true);
    const d = a.answer.data;
    expect(d.days).toHaveLength(2);
    expect(d.days[0]).toMatchObject({ day: "2026-11-30", views: 10 });
    expect(d.totals).toMatchObject({ viewCount: 900, videoCount: 7 });
    expect(d.posts.map((p: any) => p.id)).toEqual(["vidDemo0001"]);
    expect(d.account.id).toBe(CHANNEL);
    const q = sent.find((u) => u.pathname === "/v2/reports")!;
    expect(q.searchParams.get("ids")).toBe("channel==MINE");
    expect(q.searchParams.get("dimensions")).toBe("day");
    expect(q.searchParams.get("startDate")).toBe("2026-11-30");
  });
  it("shows a missing figure as not given, never as 0", async () => {
    const { r } = await build([["2026-11-30", 10, null, 30, 1, 0, 2, 3, 1]],
      { viewCount: "50", commentCount: "2" });
    const a: any = await r.connector.readResults(CLIENT, span);
    const d = a.answer.data;
    expect(d.days[0]).not.toHaveProperty("estimatedMinutesWatched");
    expect(d.posts[0]).not.toHaveProperty("likeCount");
    expect(d.posts[0].notGiven).toEqual(["likeCount"]);
    const what = d.notRead.map((n: any) => n.what);
    expect(what).toContain("estimatedMinutesWatched on 2026-11-30");
    expect(what).toContain("likeCount of vidDemo0001");
    expect(what).toContain("subscriberCount");
    expect(d.totals).not.toHaveProperty("subscriberCount");
    expect(what.some((w: string) => w.startsWith("days "))).toBe(true);
  });
  it("read answers `results` and refuses other questions", async () => {
    const { r } = await build([]);
    const a: any = await r.connector.read(CLIENT, { client: CLIENT,
      platform: "youtube", question: "results", from: "2026-11-30",
      to: "2026-12-01", metrics: ["views"] } as never);
    expect(a.ok).toBe(true);
    expect(await r.connector.read(CLIENT, { client: CLIENT,
      platform: "youtube", question: "audiences" } as never))
      .toMatchObject({ ok: false, code: "operation-not-offered" });
  });
  it("a span longer than 90 days is refused", async () => {
    const { r } = await build([]);
    expect(await r.connector.readResults(CLIENT, { ...span, from:
      "2026-01-01" })).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
  it("the token is in the header only", async () => {
    const { r } = await build([]);
    await r.connector.readResults(CLIENT, span);
    for (const q of r.seen) {
      expect(q.url).not.toContain(r.token);
      expect(q.headers.authorization).toBe(`Bearer ${r.token}`);
    }
  });
});
