// Publishing: each kind of piece once, a repeat touching nothing, a
// file off its profile refused before any request, alt text, resume.
import { describe, expect, it } from "vitest";
import { BYTES, CLIENT, json, link, mkPost, passing, rig, store, writer,
  at } from "./kit";

const FILES = { "a.jpg": BYTES, "b.png": BYTES, "c.gif": BYTES,
  "d.mp4": BYTES, "big.mp4": new Uint8Array(5_000_001) };

async function setup(o: { status?: string[]; check?: any } = {}) {
  const w = writer(o);
  const r = rig(w.handlers, () => ({ files: store(FILES),
    check: o.check ?? passing, polls: { max: 4, everyMs: 1 } }));
  await link(r);
  const cap = r.host.capabilities.worker;
  const pub = (key: string, post: unknown) => r.connector.publish(cap,
    CLIENT, { idempotencyKey: key, post: post as never });
  return { r, w, pub, cap };
}

describe("publish once", () => {
  it("words alone: one post, and a repeat touches nothing", async () => {
    const { w, pub, r } = await setup();
    const p = mkPost("text", [], "Fresh loaves at seven.");
    const a: any = await pub("key-text-0001", p);
    expect(a).toMatchObject({ ok: true, platformPostId: "5001",
      status: "published", replayed: false });
    const before = r.seen.length;
    const b: any = await pub("key-text-0001", p);
    expect(b).toMatchObject({ ok: true, platformPostId: "5001",
      replayed: true });
    expect(r.seen.length).toBe(before);
    expect(w.n.posts).toHaveLength(1);
    expect(w.n.posts[0]).toEqual({ text: "Fresh loaves at seven." });
  });
  it("two pictures: each uploaded once, one post carries both ids",
    async () => {
      const { w, pub, r } = await setup();
      const p = mkPost("carousel", ["a.jpg", "b.png"], "Two loaves",
        { altText: "A loaf", altText2: "Another loaf" });
      expect((await pub("key-pics-0001", p) as any).ok).toBe(true);
      expect((await pub("key-pics-0001", p) as any).replayed).toBe(true);
      expect(w.n.uploads).toBe(2);
      expect(w.n.posts).toHaveLength(1);
      expect(w.n.posts[0].media.media_ids).toEqual(["901", "902"]);
      expect(w.n.alt).toEqual([{ id: "901", metadata: { alt_text:
        { text: "A loaf" } } }, { id: "902", metadata: { alt_text:
        { text: "Another loaf" } } }]);
      const up = r.seen.find((x) => x.url.endsWith("2/media/upload"))!;
      expect(up.headers.authorization).toMatch(/^Bearer USER-/);
      expect(up.url).not.toContain("USER-");
    });
  it("a GIF goes up as tweet_gif, once", async () => {
    const { w, pub, r } = await setup();
    const p = mkPost("image", ["c.gif"], "Steam");
    expect((await pub("key-gif-00001", p) as any).ok).toBe(true);
    const up = r.seen.find((x) => x.url.endsWith("2/media/upload"))!;
    expect(new TextDecoder().decode(up.body)).toContain("tweet_gif");
    expect(w.n.posts).toHaveLength(1);
  });
  it("a film goes up in chunks, is looked at, then posted once",
    async () => {
      const { w, pub, r } = await setup({
        status: ["in_progress", "succeeded"] });
      const p = mkPost("short-video", ["big.mp4"], "Behind the oven");
      const a: any = await pub("key-film-0001", p);
      expect(a.ok).toBe(true);
      expect([w.n.init, w.n.append, w.n.finalize]).toEqual([1, 2, 1]);
      expect(w.n.looks).toBe(2);
      const init = r.seen.find((x) => x.url.endsWith("/initialize"))!;
      expect(JSON.parse(new TextDecoder().decode(init.body))).toEqual({
        media_type: "video/mp4", total_bytes: 5_000_001,
        media_category: "tweet_video" });
      expect((await pub("key-film-0001", p) as any).replayed).toBe(true);
      expect(w.n.posts).toHaveLength(1);
    });
  it("a film that fails processing posts nothing", async () => {
    const { w, pub } = await setup({ status: ["failed"] });
    const a: any = await pub("key-fail-0001", mkPost("short-video",
      ["d.mp4"], "x"));
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(w.n.posts).toHaveLength(0);
  });
  it("the disclosure fields go in the post", async () => {
    const { w, pub } = await setup();
    await pub("key-flags-0001", mkPost("text", [], "Ad", {
      paidPartnership: true, replySettings: "following" },
    { generatedContentLabel: true }));
    expect(w.n.posts[0]).toEqual({ text: "Ad", reply_settings:
      "following", made_with_ai: true, paid_partnership: true });
  });
});

describe("refusals before any request", () => {
  it("a file off its profile is refused with nothing sent", async () => {
    const check = async () => ({ ok: false as const,
      differences: ["fileBytes: over 5000000"] });
    const { r, pub, w } = await setup({ check });
    const before = r.seen.length;
    const a: any = await pub("key-bad-00001", mkPost("image", ["a.jpg"],
      "x"));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("fails its profile");
    expect(r.seen.length).toBe(before);
    expect(w.n.uploads + w.n.posts.length).toBe(0);
  });
  it("with no checker nothing is sent", async () => {
    const w = writer();
    const r = rig(w.handlers, () => ({ files: store(FILES) }));
    await link(r);
    const a: any = await r.connector.publish(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "key-nochk-001", post: mkPost("image",
        ["a.jpg"], "x") as never });
    expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(w.n.uploads).toBe(0);
  });
  it("what the pages do not show is refused with a reason", async () => {
    const { pub, w } = await setup();
    expect(await pub("key-story-001", mkPost("story", ["a.jpg"], "x")))
      .toMatchObject({ ok: false, code: "operation-not-offered" });
    const long = await pub("key-long-0001", mkPost("text", [],
      "x".repeat(281))) as any;
    expect(long).toMatchObject({ ok: false, code: "invalid-input" });
    expect(await pub("key-five-0001", mkPost("carousel", ["a.jpg",
      "a.jpg", "a.jpg", "a.jpg", "a.jpg"], "x"))).toMatchObject({
      ok: false, code: "invalid-input" });
    expect(await pub("key-priv-0001", mkPost("text", [], "x", {},
      { privacy: "private" }))).toMatchObject({ ok: false,
      code: "invalid-input" });
    expect(w.n.posts).toHaveLength(0);
  });
  it("another call under a used key, or no worker, is refused",
    async () => {
      const { pub, r } = await setup();
      await pub("key-same-0001", mkPost("text", [], "one"));
      expect(await pub("key-same-0001", mkPost("text", [], "two")))
        .toMatchObject({ ok: false, code: "idempotency-conflict" });
      expect(await r.connector.publish(r.host.capabilities.link as never,
        CLIENT, { idempotencyKey: "key-nowk-0001", post: mkPost("text",
          [], "x") as never })).toMatchObject({ ok: false,
        code: "not-permitted" });
    });
});

describe("a call that stopped part-way", () => {
  it("resumes from its steps: the upload is not repeated", async () => {
    const w = writer();
    let down = true;
    // The drop comes before the post is sent: a lost answer to the post
    // itself is never sent again (audit-once.test.ts).
    const r = rig([at("POST", "2/media/metadata", () => {
      if (down) throw new Error("connection reset");
      return json(200, { data: { id: "x" } });
    }), ...w.handlers], () => ({ files: store(FILES), check: passing }));
    await link(r);
    const cap = r.host.capabilities.worker;
    const p = mkPost("image", ["a.jpg"], "Rye", { altText: "Rye" });
    const a: any = await r.connector.publish(cap, CLIENT,
      { idempotencyKey: "key-part-0001", post: p as never });
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    down = false;
    const b: any = await r.connector.publish(cap, CLIENT,
      { idempotencyKey: "key-part-0001", post: p as never });
    expect(b.ok).toBe(true);
    expect(w.n.uploads).toBe(1);
    expect(w.n.posts).toHaveLength(1);
  });
});
