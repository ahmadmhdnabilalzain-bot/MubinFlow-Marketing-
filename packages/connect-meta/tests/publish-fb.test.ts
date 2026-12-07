// Publishing to a Facebook Page, removing a post, and acting once.
import { describe, expect, it } from "vitest";
import {
  BYTES, CLIENT, fbMeta as meta, files, link, mkPost, rig, store,
} from "./wkit";
import { PAGES } from "./kit";

const PAGE = PAGES.data[0]!.access_token;
const build = (m: ReturnType<typeof meta>, refs: string[],
  extra: object = {}) => rig(m.handlers, undefined, () => ({
  files: files(store(...refs)), check: async () => ({ ok: true as const }),
  ...extra }));
const pub = (r: any, post: unknown, key = "key-fb-000001") =>
  r.connector.publish(r.host.capabilities.worker, CLIENT,
    { idempotencyKey: key, post });

describe("Facebook publishing", () => {
  it("a plain post goes to the feed with the Page's token", async () => {
    const m = meta();
    const r = build(m, []);
    await link(r, "facebook");
    const a: any = await pub(r, mkPost("facebook", "text", [], "Open "
      + "today", { link: "https://example.com/menu" }));
    expect(a).toMatchObject({ ok: true, platformPostId: "1001_501" });
    expect(m.seen.posts[0]!.body).toContain("message=Open+today");
    expect(m.seen.posts[0]!.auth).toBe(`Bearer ${PAGE}`);
  });
  it("a picture goes as bytes in a form, not as an address", async () => {
    const m = meta();
    const r = build(m, ["a.jpg"]);
    await link(r, "facebook");
    const a: any = await pub(r, mkPost("facebook", "image", ["a.jpg"],
      "Fresh", { altText: "A loaf" }));
    expect(a).toMatchObject({ ok: true, platformPostId: "1001_602" });
    const body = m.seen.posts[0]!.body;
    expect(body).toContain('name="source"');
    expect(body).toContain('name="caption"');
    expect(body).toContain("Fresh");
    expect(body).toContain('name="alt_text_custom"');
    expect(r.seen.some((c: any) => c.url.includes("files.example")))
      .toBe(false);
  });
  it("several pictures go up unpublished, then one post", async () => {
    const m = meta();
    const r = build(m, ["a.jpg", "b.jpg"]);
    await link(r, "facebook");
    const a: any = await pub(r, mkPost("facebook", "carousel",
      ["a.jpg", "b.jpg"], "Two"));
    expect(a.ok).toBe(true);
    const photos = m.seen.posts.filter((p) => p.path.endsWith("/photos"));
    expect(photos).toHaveLength(2);
    expect(photos[0]!.body).toContain('name="published"');
    expect(photos[0]!.body).toContain('name="temporary"');
    const feed = m.seen.posts.find((p) => p.path.endsWith("/feed"))!;
    expect(decodeURIComponent(feed.body)).toContain(
      'attached_media[0]={"media_fbid":"601"}');
  });
  it("a film takes an address; a reel takes bytes in three steps",
    async () => {
      const m = meta();
      const r = build(m, ["f.mp4", "r.mp4"]);
      await link(r, "facebook");
      const f: any = await pub(r, mkPost("facebook", "long-video",
        ["f.mp4"], "Film", { title: "Our oven" }), "key-fb-000002");
      expect(f).toMatchObject({ ok: true, platformPostId: "701" });
      expect(decodeURIComponent(m.seen.posts[0]!.body)).toContain(
        "file_url=https://files.example/f.mp4");
      const a: any = await pub(r, mkPost("facebook", "short-video",
        ["r.mp4"], "Reel"), "key-fb-000003");
      expect(a).toMatchObject({ ok: true, platformPostId: "801" });
      const steps = m.seen.posts.slice(1).map((p) => p.path.split("/")
        .slice(-1)[0]);
      expect(steps).toEqual(["video_reels:start", "801",
        "video_reels:finish"]);
      expect(m.seen.posts[2]!.body).toBe(`0/${BYTES.length}`);
      expect(m.seen.posts[2]!.auth).toBe(`OAuth ${PAGE}`);
      expect(decodeURIComponent(m.seen.posts[3]!.body)).toContain(
        "video_state=PUBLISHED");
    });
  it("acts once: a repeat touches nothing, another post is refused",
    async () => {
      const m = meta();
      const r = build(m, []);
      await link(r, "facebook");
      const post = mkPost("facebook", "text", [], "Open today");
      await pub(r, post);
      const n = r.seen.length;
      expect(await pub(r, post)).toMatchObject({ ok: true,
        replayed: true, platformPostId: "1001_501" });
      expect(await pub(r, mkPost("facebook", "text", [], "Closed")))
        .toMatchObject({ ok: false, code: "idempotency-conflict" });
      expect(r.seen.length).toBe(n);
    });
  it("a story is not offered; a post that fails its profile is not "
    + "sent", async () => {
    const m = meta();
    const r = build(m, ["a.jpg"], { check: async () => ({ ok: false,
      differences: ["too large"] }) });
    await link(r, "facebook");
    expect(await pub(r, mkPost("facebook", "story", ["a.jpg"], undefined),
      "key-fb-000004")).toMatchObject({ ok: false,
      code: "operation-not-offered" });
    const a: any = await pub(r, mkPost("facebook", "image", ["a.jpg"],
      "x"), "key-fb-000005");
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(m.seen.posts).toHaveLength(0);
  });
  it("a post is removed by an id this connector recorded, once",
    async () => {
      const m = meta();
      const r = build(m, []);
      await link(r, "facebook");
      const made: any = await pub(r, mkPost("facebook", "text", [],
        "Open today"), "key-fb-000008");
      const id = made.platformPostId;
      const rm = (key: string, postId = id) =>
        r.connector.removePost(r.host.capabilities.worker, CLIENT,
          { idempotencyKey: key, platform: "facebook",
            platformPostId: postId });
      expect(await rm("key-fb-000006")).toMatchObject({ ok: true });
      expect(await rm("key-fb-000006")).toMatchObject({ ok: true,
        replayed: true });
      expect(m.seen.posts.filter((p) => p.path.includes("DELETE")))
        .toHaveLength(1);
      expect(await rm("key-fb-000007", "1001_999")).toMatchObject({
        ok: false, code: "not-found" });
      expect(await rm("key-fb-000009", "../me")).toMatchObject({
        ok: false, code: "invalid-input" });
      expect(m.seen.posts.filter((p) => p.path.includes("DELETE")))
        .toHaveLength(1);
    });
});
