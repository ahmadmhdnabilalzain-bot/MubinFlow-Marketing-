// Reading: the days, the audience and the posts of Instagram, the
// Page's days for Facebook, current names with old ones beside them,
// and what could not be read.
import { describe, expect, it } from "vitest";
import { CLIENT, healthy, json, link, on, rig } from "./kit";

const q = (u: URL, k: string) => u.searchParams.get(k) ?? "";
const day = (u: URL) => new Date(Number(q(u, "since")) * 1000)
  .toISOString().slice(0, 10);

function insights(u: URL) {
  const m = q(u, "metric");
  if (m === "online_followers") return json(200, { data: [{
    name: "online_followers", period: "lifetime", values: [{
      value: { "9": 12, "20": 40 } }] }] });
  if (m === "follower_demographics") {
    const b = q(u, "breakdown");
    return json(200, { data: [{ name: m, total_value: { breakdowns: [{
      dimension_keys: ["timeframe", b], results: [{
        dimension_values: ["THIS_MONTH", b === "age" ? "25-34" : "AE"],
        value: 7 }] }] } }] });
  }
  const d = Number(day(u).slice(-2));
  return json(200, { data: m.split(",").map((name) => ({ name,
    period: "day", total_value: { value: name === "views" && d === 2
      ? 0 : d * 10 } })) });
}

const media = on("2001/media", () => json(200, { data: [
  { id: "3001", media_type: "VIDEO", media_product_type: "REELS",
    timestamp: "2026-12-02T10:00:00+0000", permalink: "https://x/m1",
    like_count: 5, comments_count: 1 },
  { id: "3002", media_type: "IMAGE", media_product_type: "FEED",
    timestamp: "2026-12-01T10:00:00+0000", permalink: "https://x/m2",
    comments_count: 2 }] }));
const post = on(/^300\d\/insights$/, (u) => json(200, { data:
  q(u, "metric").split(",").filter((n) => n !== "saved")
    .map((name) => ({ name, period: "lifetime", values: [{ value: 3 }] })) }));

describe("Instagram results", () => {
  const routes = () => [...healthy(), on("2001/insights", insights), media,
    post];
  it("gives each day's figures under the platform's current names",
    async () => {
      const r = rig(routes());
      await link(r);
      const a: any = await r.connector.readResults(CLIENT, {
        platform: "instagram", from: "2026-12-01", to: "2026-12-03" });
      expect(a.ok).toBe(true);
      expect(a.answer).toMatchObject({ asData: true,
        platform: "instagram" });
      const d = a.answer.data;
      expect(d.days.map((x: any) => x.day)).toEqual(
        ["2026-12-01", "2026-12-02", "2026-12-03"]);
      expect(d.days[0].figures).toEqual({ reach: 10, views: 10,
        accounts_engaged: 10, total_interactions: 10,
        follows_and_unfollows: 10, profile_links_taps: 10 });
      // A zero the platform gave stays a zero; a missing one is absent.
      expect(d.days[1].figures.views).toBe(0);
      expect(d.names).toContainEqual(expect.objectContaining({
        current: "views", was: ["impressions"] }));
      expect(d.notRead).toContainEqual(expect.objectContaining({
        what: "profile visits, by day" }));
    });
  it("reads the audience and each post's figures", async () => {
    const r = rig(routes());
    await link(r);
    const a: any = await r.connector.readResults(CLIENT, {
      platform: "instagram", from: "2026-12-01", to: "2026-12-02" });
    const d = a.answer.data;
    expect(d.audience.country).toEqual([{ key: "AE", value: 7 }]);
    expect(d.audience.age).toEqual([{ key: "25-34", value: 7 }]);
    expect(d.audience.onlineFollowers).toEqual({ "9": 12, "20": 40 });
    expect(d.posts).toHaveLength(2);
    expect(d.posts[0]).toMatchObject({ id: "3001", kind: "reel",
      address: "https://x/m1" });
    expect(d.posts[0].figures.ig_reels_avg_watch_time).toBe(3);
    expect(d.posts[1].kind).toBe("image");
    // Likes the insights lacked come from the list; absent stays absent.
    expect(d.posts[1].figures.comments).toBe(3);
  });
  it("names a metric Meta refuses, and reads the rest", async () => {
    const r = rig([...healthy(), on("2001/insights", (u) =>
      q(u, "metric").includes("accounts_engaged")
        ? json(400, { error: { code: 100,
          message: "(#100) metric is not valid" } }) : insights(u)),
    media, post]);
    await link(r);
    const a: any = await r.connector.readResults(CLIENT, {
      platform: "instagram", from: "2026-12-01", to: "2026-12-02" });
    expect(a.ok).toBe(true);
    const d = a.answer.data;
    expect(d.days[0].figures.accounts_engaged).toBeUndefined();
    expect(d.days[0].figures.reach).toBe(10);
    expect(d.notRead).toContainEqual({ what: "accounts_engaged, by day",
      why: expect.stringContaining("metric is not valid") });
  });
  it("answers `read` results over the last 28 days by default",
    async () => {
      const r = rig(routes());
      await link(r);
      const a: any = await r.connector.read(CLIENT, { client: CLIENT,
        platform: "instagram", question: "results" });
      expect(a.ok).toBe(true);
      const days = a.answer.data.days;
      expect(days).toHaveLength(28);
      expect(days[27].day).toBe("2026-12-05");
      const n = await r.connector.read(CLIENT, { client: CLIENT,
        platform: "instagram", question: "pixels" });
      expect(n).toMatchObject({ ok: false,
        code: "operation-not-offered" });
    });
  it("refuses a span over 90 days and a facebook-less platform",
    async () => {
      const r = rig(routes());
      await link(r);
      expect(await r.connector.readResults(CLIENT, { platform:
        "instagram", from: "2026-01-01", to: "2026-12-01" }))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect(await r.connector.readResults(CLIENT, { platform: "tiktok",
        from: "2026-12-01", to: "2026-12-02" }))
        .toMatchObject({ ok: false, code: "invalid-input" });
    });
  it("every call carries the token in the header alone", async () => {
    const r = rig(routes());
    await link(r);
    await r.connector.readResults(CLIENT, { platform: "instagram",
      from: "2026-12-01", to: "2026-12-02" });
    expect(r.seen.length).toBeGreaterThan(10);
    for (const c of r.seen) {
      expect(c.url).not.toContain(r.token);
      expect(new URL(c.url).searchParams.has("access_token")).toBe(false);
      expect(c.headers.authorization).toMatch(/^Bearer \S+$/);
    }
  });
});

describe("Facebook results", () => {
  it("reads the Page's days with the Page token, old names beside",
    async () => {
      const r = rig([...healthy(), on("1001/insights", (u, req) => {
        expect(req.headers.authorization).toMatch(/^Bearer PAGE-/);
        return json(200, { data: q(u, "metric").split(",").map((name) =>
          ({ name, period: "day", values: [
            { value: 4, end_time: "2026-12-02T08:00:00+0000" },
            { value: 6, end_time: "2026-12-03T08:00:00+0000" }] })) });
      })]);
      await link(r, "facebook");
      const a: any = await r.connector.readResults(CLIENT, {
        platform: "facebook", from: "2026-12-01", to: "2026-12-02" });
      expect(a.ok).toBe(true);
      expect(a.answer.data.days).toEqual([
        { day: "2026-12-01", figures: { page_total_media_view_unique: 4,
          page_media_view: 4, page_follows: 4 } },
        { day: "2026-12-02", figures: { page_total_media_view_unique: 6,
          page_media_view: 6, page_follows: 6 } }]);
      expect(a.answer.data.names).toContainEqual(expect.objectContaining({
        current: "page_media_view", was: ["page_impressions"] }));
    });
});
