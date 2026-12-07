// Publishing to Instagram: each kind, acting once, resuming from the
// container, the quota, the checker, and what is not offered.
import { describe, expect, it } from "vitest";
import {
  at, BYTES, CLIENT, files, healthy, igMeta, json, link, mkPost, rig,
  store,
} from "./wkit";

const KEY = "key-ig-000001";
const polls = { max: 3, everyMs: 1 };
const build = (m: ReturnType<typeof igMeta>, refs: string[],
  extra: object = {}, host?: object) => rig(m.handlers, undefined, (h) => ({
  files: files(store(...refs)), polls, sleep: async () => {},
  check: async () => ({ ok: true as const }),
  ...extra, ...(host ?? {}) }));
const pub = (r: any, post: unknown, key = KEY) => r.connector.publish(
  r.host.capabilities.worker, CLIENT, { idempotencyKey: key, post });

describe("Instagram publishing", () => {
  it("publishes a picture: address, container, publish", async () => {
    const m = igMeta();
    const r = build(m, ["a.jpg"]);
    await link(r);
    const a: any = await pub(r, mkPost("instagram", "image", ["a.jpg"],
      "Fresh bread", { altText: "A loaf", locationId: "1234",
        tags: "demobaker:0.5:0.25" }));
    expect(JSON.stringify(a)).toContain("published");
    expect(a).toMatchObject({ ok: true, platformPostId: "18001",
      status: "published", replayed: false });
    const f = m.seen.containers[0]!;
    expect(f.get("image_url")).toBe("https://files.example/a.jpg?ttl=3600");
    expect(f.get("caption")).toBe("Fresh bread");
    expect(f.get("alt_text")).toBe("A loaf");
    expect(f.get("location_id")).toBe("1234");
    expect(JSON.parse(f.get("user_tags")!)).toEqual([{ username:
      "demobaker", x: 0.5, y: 0.25 }]);
    const quotaAt = r.seen.findIndex((c: any) =>
      c.url.includes("content_publishing_limit"));
    const makeAt = r.seen.findIndex((c: any) => c.method === "POST");
    expect(quotaAt).toBeGreaterThan(-1);
    expect(quotaAt).toBeLessThan(makeAt);
    for (const c of r.seen) {
      expect(c.url).not.toContain(r.token);
      expect(c.headers.authorization).toBe(`Bearer ${r.token}`);
    }
  });
  it("a repeat with the key returns the first outcome, no call",
    async () => {
      const m = igMeta();
      const r = build(m, ["a.jpg"]);
      await link(r);
      const post = mkPost("instagram", "image", ["a.jpg"], "Fresh");
      await pub(r, post);
      const n = r.seen.length;
      expect(await pub(r, post)).toMatchObject({ ok: true,
        platformPostId: "18001", replayed: true });
      expect(r.seen.length).toBe(n);
      const other = await pub(r, mkPost("instagram", "image", ["a.jpg"],
        "Different words"));
      expect(other).toMatchObject({ ok: false,
        code: "idempotency-conflict" });
      expect(r.seen.length).toBe(n);
    });
  it("two calls with one key at once make one container", async () => {
    const m = igMeta();
    const r = build(m, ["a.jpg"]);
    await link(r);
    const post = mkPost("instagram", "image", ["a.jpg"], "Fresh");
    const [a, b]: any[] = await Promise.all([pub(r, post), pub(r, post)]);
    expect(a.ok && b.ok).toBe(true);
    expect(m.seen.containers).toHaveLength(1);
    expect(m.seen.published).toHaveLength(1);
  });
  it("a failure before publishing resumes from the container",
    async () => {
      const m = igMeta();
      let down = true;
      const r = build({ ...m, handlers: [at("GET", /^\d+$/, () => {
        if (down) throw new Error("socket closed");
        return undefined;
      }), ...m.handlers] } as any, ["a.jpg"]);
      await link(r);
      const post = mkPost("instagram", "image", ["a.jpg"], "Fresh");
      const a: any = await pub(r, post);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(m.seen.containers).toHaveLength(1);
      down = false;
      const b: any = await pub(r, post);
      expect(b).toMatchObject({ ok: true, platformPostId: "18001" });
      expect(m.seen.containers).toHaveLength(1);
      expect(m.seen.published).toEqual(["7001"]);
    });
  it("a publication with no answer is an unknown outcome, final",
    async () => {
      const m = igMeta();
      const r = build({ ...m, handlers: [at("POST",
        "2001/media_publish", () => { throw new Error("socket closed"); }),
      ...m.handlers] } as any, ["a.jpg"]);
      await link(r);
      const post = mkPost("instagram", "image", ["a.jpg"], "Fresh");
      expect(await pub(r, post)).toMatchObject({ ok: false,
        code: "platform-error" });
      const n = r.seen.length;
      for (let i = 0; i < 2; i++) {
        const b: any = await pub(r, post);
        expect(b).toMatchObject({ ok: false, code: "platform-error",
          message: "outcome unknown: look at the account" });
      }
      expect(r.seen.length).toBe(n);
    });
  it("a reel goes up as bytes, waits a bounded time, then resumes",
    async () => {
      const m = igMeta({ statuses: ["IN_PROGRESS", "IN_PROGRESS",
        "IN_PROGRESS", "FINISHED"] });
      const slept: number[] = [];
      const r = build(m, ["r.mp4", "c.jpg"], { sleep: async (n: number) => {
        slept.push(n);
      } });
      await link(r);
      const post = mkPost("instagram", "short-video", ["r.mp4"], "Reel",
        { coverFile: "c.jpg", shareToFeed: true, thumbOffsetMs: 1500,
          collaborators: "friendbakery" });
      const a: any = await pub(r, post);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("same key");
      expect(slept).toEqual([1, 1]);
      const f = m.seen.containers[0]!;
      expect(f.get("media_type")).toBe("REELS");
      expect(f.get("upload_type")).toBe("resumable");
      expect(f.get("cover_url")).toContain("c.jpg");
      expect(f.get("share_to_feed")).toBe("true");
      expect(f.get("thumb_offset")).toBe("1500");
      expect(f.get("collaborators")).toBe("friendbakery");
      const up = r.seen.find((c: any) => c.url.includes("rupload"))!;
      expect(up.url).toBe("https://rupload.facebook.com/ig-api-upload/"
        + "v27.0/7001");
      expect(up.headers).toMatchObject({ offset: "0",
        file_size: String(BYTES.length),
        authorization: `OAuth ${r.token}` });
      expect(up.body).toEqual(BYTES);
      const b: any = await pub(r, post);
      expect(b).toMatchObject({ ok: true, platformPostId: "18001" });
      expect(m.seen.containers).toHaveLength(1);
      expect(r.seen.filter((c: any) => c.url.includes("rupload")))
        .toHaveLength(1);
    });
  it("a carousel makes each child, then the parent", async () => {
    const m = igMeta();
    const r = build(m, ["a.jpg", "b.jpg", "v.mp4"]);
    await link(r);
    const a: any = await pub(r, mkPost("instagram", "carousel",
      ["a.jpg", "b.jpg", "v.mp4"], "Three", { altText1: "First",
        altText2: "Second" }));
    expect(a.ok).toBe(true);
    const c = m.seen.containers;
    expect(c).toHaveLength(4);
    expect(c[0]!.get("is_carousel_item")).toBe("true");
    expect(c[0]!.get("alt_text")).toBe("First");
    expect(c[1]!.get("alt_text")).toBe("Second");
    expect(c[2]!.get("media_type")).toBe("VIDEO");
    expect(c[3]!.get("media_type")).toBe("CAROUSEL");
    expect(c[3]!.get("children")).toBe("7001,7002,7003");
    expect(c[3]!.get("caption")).toBe("Three");
  });
  it("a story takes no caption; a story picture is an address",
    async () => {
      const m = igMeta();
      const r = build(m, ["s.jpg"]);
      await link(r);
      const no: any = await pub(r, mkPost("instagram", "story",
        ["s.jpg"], "words"), "key-ig-000002");
      expect(no).toMatchObject({ ok: false, code: "invalid-input" });
      const a: any = await pub(r, mkPost("instagram", "story",
        ["s.jpg"], undefined, { tags: "demobaker:0.1:0.9" }));
      expect(a.ok).toBe(true);
      expect(m.seen.containers[0]!.get("media_type")).toBe("STORIES");
    });
  it("at the quota it refuses and says when to come back", async () => {
    const m = igMeta({ used: 50 });
    const r = build(m, ["a.jpg"]);
    await link(r);
    const a: any = await pub(r, mkPost("instagram", "image", ["a.jpg"],
      "Fresh"));
    expect(a).toMatchObject({ ok: false, code: "rate-limited" });
    expect(a.message).toContain("2026-12-07T09:00:00.000Z".slice(0, 4));
    expect(m.seen.containers).toHaveLength(0);
  });
  it("a file that fails its profile is never sent", async () => {
    const m = igMeta();
    const r = build(m, ["r.mp4"], { check: async () => ({ ok: false,
      differences: ["frame rate 12 is below 23"] }) });
    await link(r);
    const a: any = await pub(r, mkPost("instagram", "short-video",
      ["r.mp4"], "Reel"));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("frame rate 12");
    expect(m.seen.containers).toHaveLength(0);
    expect(r.seen.some((c: any) => c.url.includes("rupload"))).toBe(false);
  });
  it("refuses what the pages do not offer", async () => {
    const m = igMeta();
    const r = build(m, ["a.png", "a.jpg"]);
    await link(r);
    const png: any = await pub(r, mkPost("instagram", "image", ["a.png"],
      "x"), "key-ig-000003");
    expect(png).toMatchObject({ ok: false, code: "invalid-input" });
    const t: any = await pub(r, mkPost("instagram", "text", [], "x"),
      "key-ig-000004");
    expect(t).toMatchObject({ ok: false, code: "operation-not-offered" });
    const rm: any = await r.connector.removePost(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "key-ig-000005", platform: "instagram",
        platformPostId: "18001" });
    expect(rm).toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(m.seen.containers).toHaveLength(0);
  });
  it("with no file store it refuses and sends nothing", async () => {
    const m = igMeta();
    const r = rig(m.handlers);
    await link(r);
    const a: any = await pub(r, mkPost("instagram", "image", ["a.jpg"],
      "x"));
    expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
  });
  it("without the worker capability, or a key, nothing happens",
    async () => {
      const r = rig(igMeta().handlers);
      await link(r);
      const post = mkPost("instagram", "image", ["a.jpg"], "x");
      expect(await r.connector.publish({} as never, CLIENT,
        { idempotencyKey: KEY, post } as never)).toMatchObject({
        ok: false, code: "not-permitted" });
      expect(await r.connector.publish(r.host.capabilities.worker,
        CLIENT, { idempotencyKey: "x", post } as never)).toMatchObject({
        ok: false, code: "invalid-input" });
    });
});
void healthy; void json;
