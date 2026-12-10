import { describe, expect, it } from "vitest";
import { ep } from "./kit";
import { trendRig } from "./trend-kit";

const TAG = "/v1/tiktok/search/hashtag";
const FEED = "/v1/tiktok/get-trending-feed";
const NEWS = "/v1/google/search";
const vid = (id: string, who: string, day: number) => ({ aweme_id: id,
  create_time: Date.parse(`2026-12-${String(day).padStart(2, "0")}`
    + "T10:00:00Z") / 1000, author: { unique_id: who },
  statistics: { play_count: 1000 } });
const q = { kind: "tag", term: "#pourover" } as const;

describe("off unless a key is stored", () => {
  it("refuses not-connected and calls nothing", async () => {
    const r = await trendRig({ token: false, routes: [ep(TAG, {})] });
    expect(await r.reader.read(q)).toMatchObject(
      { ok: false, code: "not-connected" });
    expect(r.seen).toHaveLength(0);
    expect(r.reader.spentMicros()).toBe(0);
  });
});

describe("a hashtag read", () => {
  it("sends the key in a header, the tag without #", async () => {
    const r = await trendRig({ routes: [ep(TAG, { aweme_list:
      [vid("1", "Ann", 9), vid("2", "Bob", 8)], has_more: false })] });
    const a: any = await r.reader.read(q);
    expect(a.ok).toBe(true);
    expect(r.seen[0]!.headers["x-api-key"]).toBe(r.token);
    expect(r.seen[0]!.url).not.toContain(r.token);
    expect(new URL(r.seen[0]!.url).searchParams.get("hashtag"))
      .toBe("pourover");
    expect(a.posts).toHaveLength(2);
    expect(a.complete).toBe(true);
  });
  it("keeps no creator name, only a one-way key", async () => {
    const r = await trendRig({ routes: [ep(TAG, { aweme_list:
      [vid("1", "Ann", 9), vid("2", "ann", 8), vid("3", "Bob", 7)],
    has_more: false })] });
    const a: any = await r.reader.read(q);
    expect(JSON.stringify(a)).not.toMatch(/ann|bob/i);
    expect(new Set(a.posts.map((p: any) => p.creator)).size).toBe(2);
  });
  it("pages by the cursor, drops repeats, stops at the cap", async () => {
    const r = await trendRig({ routes: [ep(TAG, (x) =>
      new URL(x.url).searchParams.get("cursor")
        ? { aweme_list: [vid("2", "B", 8), vid("1", "A", 9)],
          has_more: true, cursor: "3" }
        : { aweme_list: [vid("1", "A", 9)], has_more: true,
          cursor: "2" })] });
    const a: any = await r.reader.read({ ...q, pages: 9 });
    expect(r.seen).toHaveLength(3);
    expect(a.posts.map((p: any) => p.id)).toEqual(["1", "2"]);
    expect(a.complete).toBe(false);
  });
  it("names posts it could not read", async () => {
    const r = await trendRig({ routes: [ep(TAG, { aweme_list:
      [vid("1", "A", 9), { aweme_id: "x" }], has_more: false })] });
    const a: any = await r.reader.read(q);
    expect(a.notRead[0].what).toBe("1 posts");
  });
});

describe("bounds and input", () => {
  it("refuses over the run bound before any call", async () => {
    const r = await trendRig({ bounds: { maxRunMicros: 1000 },
      routes: [ep(TAG, {})] });
    const a: any = await r.reader.read(q);
    expect(a.message).toMatch(/^over-bound:/);
    expect(r.seen).toHaveLength(0);
  });
  it("refuses a stale table and a bad term or region", async () => {
    const old = await trendRig({ now: "2027-06-01T00:00:00Z" });
    expect((await old.reader.read(q) as any).message)
      .toMatch(/^price-stale:/);
    const r = await trendRig();
    expect(await r.reader.read({ kind: "tag", term: "a/b" }))
      .toMatchObject({ code: "invalid-input" });
    expect(await r.reader.read({ kind: "feed", term: "" }))
      .toMatchObject({ code: "invalid-input" });
    expect(r.seen).toHaveLength(0);
  });
  it("counts what a read may cost", async () => {
    const r = await trendRig({ routes: [ep(TAG, { aweme_list: [],
      has_more: false, credits_charged: 1 })] });
    await r.reader.read(q);
    expect(r.reader.spentMicros()).toBe(1880);
  });
});

describe("the feed and news", () => {
  it("reads the region's feed", async () => {
    const r = await trendRig({ routes: [ep(FEED, { aweme_list:
      [vid("9", "Cy", 9)], has_more: false })] });
    const a: any = await r.reader.read({ kind: "feed", term: "",
      region: "ae" });
    expect(new URL(r.seen[0]!.url).searchParams.get("region"))
      .toBe("AE");
    expect(a.posts).toHaveLength(1);
  });
  it("reads headlines, https only", async () => {
    const r = await trendRig({ routes: [ep(NEWS, { results: [
      { url: "https://news.example/a", title: "Coffee boom" },
      { url: "http://bad.example/b", title: "No" }] })] });
    const a: any = await r.reader.read({ kind: "news", term: "coffee",
      region: "AE" });
    expect(a.news).toEqual([{ address: "https://news.example/a",
      title: "Coffee boom" }]);
  });
  it("answers a vendor refusal in the port's codes", async () => {
    const r = await trendRig({ routes: [ep(TAG, { error: "x" }, 429)] });
    expect(await r.reader.read(q)).toMatchObject(
      { ok: false, code: "rate-limited" });
  });
});
