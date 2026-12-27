import {
  MarketingPublicAccount, MarketingPublicPost,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { estimateYoutube, youtubeFigures, youtubeKeepUntil,
  youtubeKeepable } from "../src";
import { seconds, count } from "../src/yt-read";
import { json, rig, scripted } from "./kit";

const NOW = "2026-12-06T10:00:00Z";
const channel = (stats: object = { subscriberCount: "12300",
  videoCount: "40" }) => json(200, { items: [{ snippet: { title: "Made Up",
  customUrl: "@madeup" }, statistics: stats, contentDetails: {
  relatedPlaylists: { uploads: "UUx" } } }] });
const items = (ids: string[], next?: string) => json(200, { items:
  ids.map((id) => ({ contentDetails: { videoId: id } })),
  ...(next ? { nextPageToken: next } : {}) });
const vids = json(200, { items: [
  { id: "v1", snippet: { publishedAt: "2026-12-01T00:00:00Z",
    title: "One" }, statistics: { viewCount: "900", likeCount: "50",
    commentCount: "4" }, contentDetails: { duration: "PT1M5S" } },
  { id: "v2", snippet: { publishedAt: "2026-11-01T00:00:00Z",
    title: "Two" }, statistics: { viewCount: "70" },
  contentDetails: { duration: "PT1H" } }] });

const route = (...extra: any[]) => scripted(
  (r) => r.url.includes("/channels?") ? channel(extra[0]) : undefined,
  (r) => r.url.includes("/playlistItems?") ? items(["v1", "v2"]) : undefined,
  (r) => r.url.includes("/videos?") ? vids : undefined);

describe("youtube figures", () => {
  it("refuses until the header is known to be read", async () => {
    const { options } = await rig();
    const s = route();
    const f = youtubeFigures({ ...options, http: s.http, now: () => NOW });
    const a: any = await f.account("c", { platform: "youtube",
      handle: "madeup" });
    expect(a).toMatchObject({ ok: false, code: "not-offered" });
    expect(a.message).toContain("not found");
    expect(s.seen).toHaveLength(0);
  });
  const ready = async (s: ReturnType<typeof route>, more = {}) => {
    const { options, key } = await rig();
    return { key, f: youtubeFigures({ ...options, http: s.http,
      headerRead: { youtube: true }, now: () => NOW, ...more }) };
  };
  it("reads an account, key in the header only", async () => {
    const s = route();
    const { f, key } = await ready(s);
    const a: any = await f.account("c", { platform: "youtube",
      handle: "@madeup" });
    expect(a.account).toMatchObject({ platform: "youtube",
      handle: "madeup", followers: 12300, postCount: 40,
      nameData: "Made Up", source: { kind: "youtube-data" }, readAt: NOW });
    expect(MarketingPublicAccount.safeParse(a.account).success).toBe(true);
    expect(a.account.following).toBeUndefined();
    expect(a.account.notRead.map((n: any) => n.what)).toEqual(
      ["following", "verified", "exact followers"]);
    expect(s.seen[0]!.url).toContain("forHandle=%40madeup");
    expect(s.seen[0]!.url).not.toContain(key);
    expect(s.seen[0]!.headers["x-goog-api-key"]).toBe(key);
  });
  it("a hidden subscriber count is absent and named", async () => {
    const s = route({ hiddenSubscriberCount: true, videoCount: "3" });
    const { f } = await ready(s);
    const a: any = await f.account("c", { platform: "youtube",
      handle: "madeup" });
    expect("followers" in a.account).toBe(false);
    expect(a.account.notRead.find((n: any) => n.what === "followers")
      .why).toContain("hides");
  });
  it("reads films; a hidden figure is absent, never 0", async () => {
    const s = route();
    const { f } = await ready(s);
    const p: any = await f.posts("c", { platform: "youtube",
      handle: "madeup", since: "2026-10-01T00:00:00Z", max: 10 });
    expect(p.complete).toBe(true);
    expect(p.posts).toHaveLength(2);
    for (const x of p.posts) {
      expect(MarketingPublicPost.safeParse(x).success).toBe(true);
    }
    expect(p.posts[0]).toMatchObject({ id: "v1", views: 900, likes: 50,
      comments: 4, seconds: 65, kind: "video" });
    expect("likes" in p.posts[1]).toBe(false);
    expect(p.posts[1].seconds).toBe(3600);
  });
  it("filters by since and says when the list was cut", async () => {
    const s = scripted(
      (r) => r.url.includes("/channels?") ? channel() : undefined,
      (r) => r.url.includes("/playlistItems?")
        ? items(["v1", "v2"], "NEXT") : undefined,
      (r) => r.url.includes("/videos?") ? vids : undefined);
    const { f } = await ready(s as any);
    const p: any = await f.posts("c", { platform: "youtube",
      handle: "madeup", since: "2026-11-15T00:00:00Z", max: 2 });
    expect(p.posts.map((x: any) => x.id)).toEqual(["v1"]);
    expect(p.complete).toBe(false);
  });
  it("stops with an error when a page token comes back again", async () => {
    let pages = 0;
    const s = scripted(
      (r) => r.url.includes("/channels?") ? channel() : undefined,
      // counted, so a loop fails here and never hangs
      (r) => r.url.includes("/playlistItems?")
        ? items([], (pages += 1) > 20 ? undefined : "SAME") : undefined,
      (r) => r.url.includes("/videos?") ? vids : undefined);
    const { f } = await ready(s as any);
    const p: any = await f.posts("c", { platform: "youtube",
      handle: "madeup", since: "2026-11-15T00:00:00Z", max: 2 });
    expect(p).toMatchObject({ ok: false, code: "provider-error" });
    expect(p.message).toContain("page token");
    expect(pages).toBe(2);
  });
  it("can read YouTube only with the header known and a key", async () => {
    const s = route();
    const { f } = await ready(s);
    expect(await f.can("c", "youtube")).toBe(true);
    expect(await f.can("c", "instagram")).toBe(false);
    const { options } = await rig();
    const g = youtubeFigures({ ...options, http: s.http, now: () => NOW });
    expect(await g.can("c", "youtube")).toBe(false);
    const { options: bare } = await rig([]);
    const h = youtubeFigures({ ...bare, http: s.http, now: () => NOW,
      headerRead: { youtube: true } });
    expect(await h.can("c", "youtube")).toBe(false);
    expect(s.seen).toHaveLength(0);
  });
  it("refuses other platforms, bad handles and no key", async () => {
    const s = route();
    const { f } = await ready(s);
    expect(await f.account("c", { platform: "instagram", handle: "x" }))
      .toMatchObject({ code: "not-offered" });
    expect(await f.account("c", { platform: "youtube",
      handle: "a/../b" })).toMatchObject({ code: "invalid-input" });
    const { options } = await rig([]);
    const g = youtubeFigures({ ...options, http: s.http, now: () => NOW,
      headerRead: { youtube: true } });
    const r: any = await g.account("c", { platform: "youtube",
      handle: "madeup" });
    expect(r).toMatchObject({ code: "not-connected" });
    expect(r.message).toContain("google-youtube-key");
  });
  it("a quota answer is rate-limited; no channel is not-found",
    async () => {
      const q = scripted(() => json(403, { error: { code: 403, message:
        "quota", errors: [{ reason: "quotaExceeded" }] } }));
      const { f } = await ready(q as any);
      expect(await f.account("c", { platform: "youtube",
        handle: "madeup" })).toMatchObject({ code: "rate-limited" });
      const n = scripted(() => json(200, {}));
      const g = await ready(n as any);
      expect(await g.f.account("c", { platform: "youtube",
        handle: "madeup" })).toMatchObject({ code: "not-found" });
    });
  it("stops at the call bound", async () => {
    const s = route();
    const { f } = await ready(s, { maxCalls: 1 });
    expect(await f.posts("c", { platform: "youtube", handle: "madeup",
      since: "2026-01-01T00:00:00Z", max: 5 }))
      .toMatchObject({ code: "rate-limited" });
    expect(s.seen).toHaveLength(1);
  });
  it("reads durations and counts strictly", () => {
    expect(seconds("PT15M51S")).toBe(951);
    expect(seconds("P1DT1H")).toBe(90000);
    expect(seconds("P0D")).toBeUndefined();
    expect(seconds("junk")).toBeUndefined();
    expect(count("12")).toBe(12);
    expect(count("-1")).toBeUndefined();
    expect(count(undefined)).toBeUndefined();
  });
});

describe("batch statistics, buckets and storage", () => {
  const batch = json(200, { items: [{ id: "v1", snippet: {
    publishTime: "2026-12-01T00:00:00Z" }, statistics: { viewCount: "9",
    likeCount: "2", commentCount: "1" }, contentDetails: {
    duration: "65.4s" } }] });
  it("reads films from videos:batchGetStats when asked", async () => {
    const s = scripted(
      (r) => r.url.includes("/channels?") ? channel() : undefined,
      (r) => r.url.includes("/playlistItems?") ? items(["v1"])
        : undefined,
      (r) => r.url.includes("/videos:batchGetStats?") ? batch
        : undefined);
    const { options } = await rig();
    const f = youtubeFigures({ ...options, http: s.http, batchStats: true,
      headerRead: { youtube: true }, now: () => NOW });
    const p: any = await f.posts("c", { platform: "youtube",
      handle: "madeup", since: "2026-10-01T00:00:00Z", max: 5 });
    expect(p.posts[0]).toMatchObject({ id: "v1", views: 9, likes: 2,
      comments: 1, seconds: 65 });
    expect(p.notRead.map((n: any) => n.what)).toContain("titles");
    expect(s.seen.at(-1)!.url).toContain("videos:batchGetStats?");
  });
  it("reads a duration as seconds with a fraction", () => {
    expect(seconds("3.5s")).toBe(4);
    expect(seconds("0s")).toBeUndefined();
  });
  it("plans buckets apart and keeps reads 30 days", () => {
    expect(estimateYoutube({ shared: 300, searches: 30, batches: 5 }))
      .toEqual({ sharedUnits: 300, searchCalls: 30, batchCalls: 5,
        fits: true, showFirst: true });
    expect(estimateYoutube({ searches: 101 }).fits).toBe(false);
    expect(youtubeKeepUntil("2026-12-01T10:00:00Z")).toBe("2026-12-31");
    expect(youtubeKeepable("2026-12-01T10:00:00Z", "2026-12-31")).toBe(true);
    expect(youtubeKeepable("2026-12-01T10:00:00Z", "2027-01-01")).toBe(false);
    expect(youtubeKeepable("junk", "2026-12-01")).toBe(false);
  });
  it("a 403 that is not the key is passed on, not not-connected",
    async () => {
      const body = (reason: string) => scripted(() => json(403, { error: {
        code: 403, message: "no", errors: [{ reason }] } }));
      const { options } = await rig();
      const run = async (reason: string) => youtubeFigures({ ...options,
        http: body(reason).http, headerRead: { youtube: true },
        now: () => NOW }).account("c", { platform: "youtube",
        handle: "madeup" });
      expect(await run("forbidden")).toMatchObject({
        code: "provider-error" });
      expect(await run("commentsDisabled")).toMatchObject({
        code: "provider-error" });
      expect(await run("keyInvalid")).toMatchObject({
        code: "not-connected" });
      const u = scripted(() => json(401, { error: { code: 401,
        message: "x" } }));
      expect(await youtubeFigures({ ...options, http: u.http,
        headerRead: { youtube: true }, now: () => NOW }).account("c", {
        platform: "youtube", handle: "madeup" })).toMatchObject({
        code: "not-connected" });
    });
});
