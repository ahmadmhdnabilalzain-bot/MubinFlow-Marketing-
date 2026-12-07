// Each kind of piece goes up once; a repeat with its key touches
// nothing; a file that fails the profile is refused before any
// request; the file leaves encrypted.
import { describe, expect, it } from "vitest";
import {
  BYTES, CLIENT, FILE, MEDIA, decrypt, fails, filePart, json, link, post,
  rig, takes,
} from "./kit";

const KEY = "key-1234567890";
async function go(r: any, p: unknown, key = KEY) {
  return r.connector.publish(r.host.capabilities.worker, CLIENT,
    { idempotencyKey: key, post: p });
}
async function ready(handlers = takes()) {
  const r = rig(handlers.handlers);
  await link(r);
  return { r, ...handlers };
}

describe("publishing", () => {
  it("a Spotlight goes up once, with its fields, and a repeat does "
    + "nothing", async () => {
    const { r, seen } = await ready();
    const p = post("short-video", [FILE], "Fresh bread", { locale: "ar_AE",
      link: "https://demo.example/bread", stickerText: "Order now",
      stickerX: 0.5, stickerY: 0.3, caption: "Fresh today" });
    const a = await go(r, p);
    expect(a).toMatchObject({ ok: true, status: "published",
      platformPostId: "W7_EDlXWTBiXAEEniNoMPwAAYaWd5d21yeG92",
      replayed: false });
    const n = r.seen.length;
    const b = await go(r, p);
    expect(b).toMatchObject({ ok: true, replayed: true });
    expect(r.seen).toHaveLength(n);
    expect(seen.created).toHaveLength(1);
    expect(seen.finalised).toBe(1);
    expect(seen.posts).toHaveLength(1);
    expect(seen.posts[0]!.body).toEqual({ media_id: MEDIA,
      locale: "ar_AE", description: "Fresh bread",
      link: "https://demo.example/bread",
      link_sticker_placement: { center_x: 0.5, center_y: 0.3 },
      link_sticker_text: "Order now",
      captions: [{ text: "Fresh today" }] });
  });
  it("the file is encrypted with the key and iv the container call "
    + "sent, and the token is in a header", async () => {
    const { r, seen } = await ready();
    await go(r, post("short-video", [FILE], "x"));
    const c = seen.created[0];
    expect(c).toMatchObject({ type: "VIDEO" });
    expect(Buffer.from(c.key, "base64")).toHaveLength(32);
    expect(Buffer.from(c.iv, "base64")).toHaveLength(16);
    const body = new TextDecoder("latin1").decode(seen.uploaded[0]);
    expect(body).toContain('name="part_number"\r\n\r\n1');
    const post1 = r.seen.find((q) => q.url.endsWith("/media"))!;
    expect(post1.headers.authorization).toBe(`Bearer ${r.token}`);
    expect(r.seen.every((q) => !q.url.includes(r.token))).toBe(true);
    const part = filePart(seen.uploaded[0]!);
    expect(part).not.toEqual(BYTES);
    expect(decrypt(part, c.key, c.iv)).toEqual(BYTES);
  });
  it("a Story with a film and a picture, and a Saved Story", async () => {
    const { r, seen } = await ready();
    const s = await go(r, post("story", [FILE], "Open till 9", { ttl:
      "ONE_WEEK" }), "key-story-0001");
    expect(s).toMatchObject({ ok: true,
      platformPostId: `media:${MEDIA}` });
    expect(seen.posts[0]).toEqual({ path: "stories", body: {
      media_id: MEDIA, customized_ttl: { ttl: "ONE_WEEK" },
      captions: [{ text: "Open till 9" }] } });
    const i = await go(r, post("image", ["demo-bakery/pic.jpg"]),
      "key-image-0001");
    expect(i.ok).toBe(true);
    expect(seen.created[1]).toMatchObject({ type: "IMAGE" });
    const v = await go(r, post("story", [FILE], "Bread week",
      { destination: "saved-story" }), "key-saved-0001");
    expect(v).toMatchObject({ ok: true });
    expect(v.platformPostId).toMatch(/^saved:/);
    expect(seen.posts[2]!.path).toBe("saved_stories");
    expect(seen.posts[2]!.body.saved_stories[0]).toEqual({
      title: "Bread week", snap_sources: [{ media_id: MEDIA }] });
  });
  it("a Spotlight is scheduled with go_live_timestamp, a Story is "
    + "not schedulable", async () => {
    const { r, seen } = await ready();
    const when = "2026-12-20T10:00:00.000Z";
    const a = await go(r, post("short-video", [FILE], "x", {},
      when));
    expect(a).toMatchObject({ ok: true, scheduledFor: when });
    expect(seen.posts[0]!.body.go_live_timestamp).toBe(when);
    const n = r.seen.length;
    expect(await go(r, post("short-video", [FILE], "x", {},
      "2027-03-01T10:00:00.000Z"), "key-far-000001")).toMatchObject({
      ok: false, code: "operation-not-offered" });
    expect(await go(r, post("story", [FILE], undefined, {}, when),
      "key-story-sched")).toMatchObject({ ok: false,
      code: "operation-not-offered" });
    expect(r.seen).toHaveLength(n);
  });
  it("the same key for another post is a conflict", async () => {
    const { r } = await ready();
    await go(r, post("short-video", [FILE], "one"));
    expect(await go(r, post("short-video", [FILE], "two")))
      .toMatchObject({ ok: false, code: "idempotency-conflict" });
  });
  it("a file that fails the profile is refused before any request",
    async () => {
      const h = takes();
      const r = rig(h.handlers, () => ({ check: fails }));
      await link(r);
      const n = r.seen.length;
      const a = await go(r, post("short-video", [FILE], "x"));
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(a.message).toContain("too short");
      expect(r.seen).toHaveLength(n);
    });
  it("with no checker nothing is sent", async () => {
    const h = takes();
    const r = rig(h.handlers, () => ({ check: undefined as never }));
    await link(r);
    const n = r.seen.length;
    expect(await go(r, post("short-video", [FILE], "x"))).toMatchObject({
      ok: false, code: "operation-not-offered" });
    expect(r.seen).toHaveLength(n);
  });
  it("refuses what the pages do not show, before any request",
    async () => {
      const { r } = await ready();
      const n = r.seen.length;
      const refuse = async (p: unknown, code: string, key: string) =>
        expect(await go(r, p, key)).toMatchObject({ ok: false, code });
      await refuse(post("text", [], "hello"), "operation-not-offered",
        "key-text-00001");
      await refuse(post("carousel", [FILE, FILE]), "operation-not-offered",
        "key-carou-0001");
      await refuse(post("story", [FILE], "مرحبا"), "invalid-input",
        "key-arab-00001");
      await refuse(post("story", [FILE], "x", { stickerText: "Hi" }),
        "invalid-input", "key-sticker-01");
      await refuse(post("short-video", [FILE], "x".repeat(161)),
        "invalid-input", "key-long-00001");
      await refuse(post("short-video", ["demo-bakery/pic.jpg"], "x"),
        "invalid-input", "key-pic-000001");
      await refuse(post("short-video", [FILE], "x", { link: "ftp://a" }),
        "invalid-input", "key-link-00001");
      expect(r.seen).toHaveLength(n);
    });
  it("needs the worker capability and a key", async () => {
    const { r } = await ready();
    const p = post("short-video", [FILE], "x");
    expect(await r.connector.publish({} as never, CLIENT,
      { idempotencyKey: KEY, post: p } as never)).toMatchObject({
      ok: false, code: "not-permitted" });
    expect(await go(r, p, "short")).toMatchObject({ ok: false,
      code: "invalid-input" });
  });
  it("a rate-limit answer is honoured, and the repeat resumes "
    + "without a second upload", async () => {
    const h = takes();
    let limited = true;
    const r = rig([(q, u) => {
      if (limited && q.method === "POST" && /spotlights$/.test(u.pathname)) {
        limited = false;
        return json(429, { error_code: "RATE_LIMIT" },
          { "retry-after": "120" });
      }
      return undefined;
    }, ...h.handlers]);
    await link(r);
    const p = post("short-video", [FILE], "x");
    const a = await go(r, p);
    expect(a).toMatchObject({ ok: false, code: "rate-limited" });
    const n = r.seen.length;
    expect(await go(r, p)).toMatchObject({ ok: false,
      code: "rate-limited" });
    expect(r.seen).toHaveLength(n);
    r.host.test.clock.advance(121_000);
    expect(await go(r, p)).toMatchObject({ ok: true });
    expect(h.seen.created).toHaveLength(1);
    expect(h.seen.posts).toHaveLength(1);
  });
  it("a post whose answer was lost is not sent again", async () => {
    const h = takes();
    let lose = true;
    const r = rig([(q, u) => {
      if (lose && q.method === "POST" && /spotlights$/.test(u.pathname)) {
        lose = false; throw new Error("socket closed");
      }
      return undefined;
    }, ...h.handlers]);
    await link(r);
    const p = post("short-video", [FILE], "x");
    const a = await go(r, p);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    const b = await go(r, p);
    expect(b).toMatchObject({ ok: false, code: "platform-error" });
    expect(b.message).toContain("look at the profile");
    expect(h.seen.posts).toHaveLength(0);
    expect(h.seen.created).toHaveLength(1);
  });
});

describe("removing", () => {
  it("deletes a Spotlight and a Saved Story once; not a Story",
    async () => {
      const { r, seen } = await ready();
      const rm = (id: string, key: string) => r.connector.removePost(
        r.host.capabilities.worker, CLIENT, { idempotencyKey: key,
          platform: "snapchat", platformPostId: id });
      const a = await rm("W7_EDlXWTBiXAEEniNoMPwAAYaWd5d21yeG92",
        "key-del-000001");
      expect(a).toMatchObject({ ok: true });
      await rm("W7_EDlXWTBiXAEEniNoMPwAAYaWd5d21yeG92", "key-del-000001");
      expect(seen.deletes).toHaveLength(1);
      expect(seen.deletes[0]).toContain("/spotlights/");
      const s = await rm(`saved:${MEDIA}`, "key-del-000002");
      expect(s.ok).toBe(true);
      expect(seen.deletes[1]).toContain(`/saved_stories/${MEDIA}`);
      expect(await rm(`media:${MEDIA}`, "key-del-000003")).toMatchObject({
        ok: false, code: "operation-not-offered" });
    });
});

describe("secrets in messages", () => {
  it("Snapchat's words never carry the token, refresh token, key or iv",
    async () => {
      const h = takes();
      const r = rig([(q, u) => {
        if (q.method !== "POST" || !/spotlights$/.test(u.pathname)) return;
        const { created } = h.seen;
        return json(400, { error_code: "VALIDATION", display_message:
          `${q.headers.authorization} ${created[0].key} ${created[0].iv}` });
      }, ...h.handlers]);
      await link(r, { refreshToken: r.refresh });
      const a: any = await go(r, post("short-video", [FILE], "x"));
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message.startsWith("Snapchat said:")).toBe(true);
      for (const s of [r.token, r.refresh, h.seen.created[0].key,
        h.seen.created[0].iv]) expect(a.message).not.toContain(s);
      expect(a.message).toContain("[secret]");
      // Snapchat's own refusal is final: a repeat sends nothing more.
      const n = r.seen.length;
      expect(await go(r, post("short-video", [FILE], "x")))
        .toMatchObject({ ok: false, code: "platform-error" });
      expect(r.seen).toHaveLength(n);
    });
});
