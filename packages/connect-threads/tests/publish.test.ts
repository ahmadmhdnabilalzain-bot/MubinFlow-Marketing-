// Publishing: each kind once, a repeat touching nothing, the post held
// until dueAt, a file off its profile refused, the AI label on the
// parent only, the quota, resume. Stand-ins only.
import { describe, expect, it } from "vitest";
import { at, BYTES, CLIENT, files, json, link, mkPost, passing, rig,
  START, writer } from "./kit";

const FILES = { "a.jpg": BYTES, "b.png": BYTES, "c.mp4": BYTES };

async function setup(o: { status?: string[]; used?: number;
  check?: any } = {}) {
  const w = writer(o);
  const r = rig(w.handlers, () => ({ files: files(FILES),
    check: o.check ?? passing, polls: { max: 3, everyMs: 1 } }));
  await link(r);
  const cap = r.host.capabilities.worker;
  const pub = (key: string, post: unknown) => r.connector.publish(cap,
    CLIENT, { idempotencyKey: key, post: post as never });
  return { r, w, pub };
}

describe("publish once", () => {
  it("words alone: one post, a repeat touches nothing", async () => {
    const { w, pub, r } = await setup();
    const p = mkPost("text", [], "Fresh loaves at seven.");
    const a: any = await pub("key-text-0001", p);
    expect(a).toMatchObject({ ok: true, platformPostId: "5001",
      status: "published", replayed: false });
    const before = r.seen.length;
    expect(await pub("key-text-0001", p)).toMatchObject({ ok: true,
      platformPostId: "5001", replayed: true });
    expect(r.seen.length).toBe(before);
    expect(w.n.containers).toEqual([{ text: "Fresh loaves at seven.",
      media_type: "TEXT", access_token: expect.stringMatching(/^USER-/) }]);
    expect(w.n.publishes).toEqual(["701"]);
  });
  it("a picture goes as an address, with alt text, then is looked at",
    async () => {
      const { w, pub } = await setup({ status: ["IN_PROGRESS",
        "FINISHED"] });
      const a: any = await pub("key-pic-00001", mkPost("image",
        ["a.jpg"], "Loaf", { altText: "A loaf" }));
      expect(a.ok).toBe(true);
      expect(w.n.containers[0]).toMatchObject({ media_type: "IMAGE",
        image_url: "https://files.example.test/a.jpg",
        alt_text: "A loaf", text: "Loaf" });
      expect(w.n.looks).toBe(2);
    });
  it("a carousel: one container each, the whole, one publish; the AI "
    + "label on the parent only", async () => {
    const { w, pub } = await setup();
    const p = mkPost("carousel", ["a.jpg", "c.mp4"], "Two",
      { altText1: "One", altText2: "Two" },
      { generatedContentLabel: true });
    expect((await pub("key-car-00001", p) as any).ok).toBe(true);
    const [c1, c2, main] = w.n.containers;
    expect(c1).toMatchObject({ is_carousel_item: "true",
      media_type: "IMAGE", alt_text: "One" });
    expect(c2).toMatchObject({ is_carousel_item: "true",
      media_type: "VIDEO", video_url: "https://files.example.test/c.mp4" });
    expect(c1).not.toHaveProperty("is_made_with_ai");
    expect(c2).not.toHaveProperty("is_made_with_ai");
    expect(main).toMatchObject({ media_type: "CAROUSEL",
      children: "701,702", is_made_with_ai: "true", text: "Two" });
    expect(w.n.publishes).toEqual(["703"]);
  });
  it("a film ending in ERROR posts nothing", async () => {
    const { w, pub } = await setup({ status: ["ERROR"] });
    const a: any = await pub("key-fail-0001", mkPost("short-video",
      ["c.mp4"], "x"));
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(w.n.publishes).toHaveLength(0);
  });
  it("the topic, reply control and link go in the container",
    async () => {
      const { w, pub } = await setup();
      await pub("key-flags-0001", mkPost("text", [],
        "Read https://example.test/a", { topicTag: "Bread",
          replyControl: "followers_only",
          linkAttachment: "https://example.test/b" }));
      expect(w.n.containers[0]).toMatchObject({ topic_tag: "Bread",
        reply_control: "followers_only",
        link_attachment: "https://example.test/b" });
    });
});

describe("held until dueAt", () => {
  it("a future post sends nothing and writes no outcome", async () => {
    const { w, pub, r } = await setup();
    const later = "2026-12-10T12:00:00.000Z";
    const p = mkPost("text", [], "Later", {}, {}, later);
    const before = r.seen.length;
    const a: any = await pub("key-held-0001", p);
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("held");
    expect(r.seen.length).toBe(before);
    expect(w.n.publishes).toHaveLength(0);
    // the same key works once the time has come: nothing was kept
    const now = mkPost("text", [], "Later", {}, {}, START);
    expect(await pub("key-held-0001", now)).toMatchObject({ ok: true,
      replayed: false });
    expect(w.n.publishes).toHaveLength(1);
  });
  it("a post due now or soon is sent", async () => {
    const { w, pub } = await setup();
    const soon = "2026-12-10T09:00:30.000Z";
    expect((await pub("key-soon-0001", mkPost("text", [], "Soon", {},
      {}, soon)) as any).ok).toBe(true);
    expect(w.n.publishes).toHaveLength(1);
  });
});

describe("refusals before any request", () => {
  it("a file off its profile is refused with nothing sent", async () => {
    const check = async () => ({ ok: false as const,
      differences: ["fileBytes: over 8000000"] });
    const { r, pub, w } = await setup({ check });
    const a: any = await pub("key-bad-00001", mkPost("image",
      ["a.jpg"], "x"));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("fails its profile");
    expect(w.n.containers).toHaveLength(0);
    expect(r.seen.some((x) => x.method === "POST"
      && x.url.endsWith("/threads_publish"))).toBe(false);
  });
  it("with no checker nothing is sent", async () => {
    const w = writer();
    const r = rig(w.handlers, () => ({ files: files(FILES) }));
    await link(r);
    const a: any = await r.connector.publish(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "key-nochk-001", post: mkPost("image",
        ["a.jpg"], "x") as never });
    expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(w.n.containers).toHaveLength(0);
  });
  it("what the pages do not show is refused with a reason", async () => {
    const { pub, w } = await setup();
    const code = async (k: string, p: unknown) =>
      (await pub(k, p) as any).code;
    expect(await code("key-story-001", mkPost("story", ["a.jpg"], "x")))
      .toBe("operation-not-offered");
    expect(await code("key-long-0001", mkPost("text", [],
      "x".repeat(501)))).toBe("invalid-input");
    expect(await code("key-emoji-001", mkPost("text", [],
      "😀".repeat(126)))).toBe("invalid-input");
    expect(await code("key-one-00001", mkPost("carousel", ["a.jpg"],
      "x"))).toBe("invalid-input");
    expect(await code("key-many-0001", mkPost("text", [],
      Array.from({ length: 6 }, (_, i) => `https://e.test/${i}`)
        .join(" ")))).toBe("invalid-input");
    expect(await code("key-priv-0001", mkPost("text", [], "x", {},
      { privacy: "private" }))).toBe("invalid-input");
    expect(await code("key-tag-00001", mkPost("text", [], "x",
      { topicTag: "a.b" }))).toBe("invalid-input");
    expect(w.n.containers).toHaveLength(0);
  });
  it("the daily quota stops a post before any container", async () => {
    const { pub, w } = await setup({ used: 250 });
    const a: any = await pub("key-quota-001", mkPost("text", [], "x"));
    expect(a).toMatchObject({ ok: false, code: "rate-limited" });
    expect(w.n.containers).toHaveLength(0);
  });
  it("a used key for another call, or no worker, is refused",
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
  it("resumes from its steps: the container is not made twice",
    async () => {
      const w = writer();
      let down = true;
      const r = rig([at("POST", /^\d+\/threads_publish$/, (_u, req) => {
        if (down) throw new Error("connection reset");
        return json(200, { id: "5999" });
      }), ...w.handlers], () => ({ files: files(FILES), check: passing,
        polls: { max: 2, everyMs: 1 } }));
      await link(r);
      const cap = r.host.capabilities.worker;
      const p = mkPost("image", ["a.jpg"], "Rye");
      const go = () => r.connector.publish(cap, CLIENT,
        { idempotencyKey: "key-part-0001", post: p as never });
      expect(await go()).toMatchObject({ ok: false,
        code: "platform-error" });
      down = false;
      expect(await go()).toMatchObject({ ok: true,
        platformPostId: "5999" });
      expect(w.n.containers).toHaveLength(1);
    });
});
