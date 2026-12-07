// Publishing: each kind of piece goes up once; a repeat with the same
// key touches nothing; a file that fails its profile is refused before
// any request; what the pages do not show is refused with a name.
import { describe, expect, it } from "vitest";
import {
  at, body, CLIENT, files, json, linked, LOC, mkPost, store, V4,
} from "./kit";

const NAME = `${LOC}/localPosts/abc-123_X`;
const posts = (state = "LIVE") => at("POST", V4, `${LOC}/localPosts`,
  () => json(200, { name: NAME, state }));
const gallery = at("POST", V4, `${LOC}/media`, () => json(200, {
  name: `${LOC}/media/AF1Qip-9` }));
const writes = (x: { calls: (re: RegExp) => unknown[] }) =>
  x.calls(/mybusiness\.googleapis\.com/);

describe("a post", () => {
  it("publishes a standard post with one photo, by address", async () => {
    const x = await linked([posts()]);
    const out = await x.publish(mkPost("image", ["a.jpg"], "Fresh bread.",
      { languageCode: "en-US", ctaType: "ORDER",
        ctaUrl: "https://shop.example/order" }));
    expect(out).toMatchObject({ ok: true, platformPostId: NAME,
      status: "published", replayed: false });
    const sent = body(writes(x)[0] as never);
    expect(sent).toMatchObject({ topicType: "STANDARD",
      summary: "Fresh bread.", languageCode: "en-US",
      callToAction: { actionType: "ORDER",
        url: "https://shop.example/order" },
      media: [{ mediaFormat: "PHOTO" }] });
    expect(sent.media[0].sourceUrl).toBe(
      "https://files.example/a.jpg?ttl=3600");
    expect(sent.scheduledTime).toBeUndefined();
  });
  it("publishes a text post with no media", async () => {
    const x = await linked([posts()]);
    const out = await x.publish(mkPost("text", [], "Open late tonight."));
    expect(out.ok).toBe(true);
    expect(body(writes(x)[0] as never).media).toBeUndefined();
  });
  it("publishes an event with its schedule", async () => {
    const x = await linked([posts()]);
    const out = await x.publish(mkPost("text", [], "Come and taste.",
      { topic: "event", eventTitle: "Tasting night",
        startDate: "2026-12-20", startTime: "18:00",
        endDate: "2026-12-20", endTime: "21:30" }));
    expect(out.ok).toBe(true);
    expect(body(writes(x)[0] as never)).toMatchObject({
      topicType: "EVENT", event: { title: "Tasting night", schedule: {
        startDate: { year: 2026, month: 12, day: 20 },
        startTime: { hours: 18, minutes: 0, seconds: 0, nanos: 0 },
        endTime: { hours: 21, minutes: 30 } } } });
  });
  it("publishes an offer with its code, link and terms", async () => {
    const x = await linked([posts()]);
    const out = await x.publish(mkPost("image", ["a.jpg"], "Two for one.",
      { topic: "offer", eventTitle: "Two for one", startDate: "2026-12-10",
        startTime: "08:00", endDate: "2026-12-12", endTime: "20:00",
        couponCode: "BREAD2", redeemUrl: "https://shop.example/r",
        terms: "While stocks last." }));
    expect(out.ok).toBe(true);
    const sent = body(writes(x)[0] as never);
    expect(sent.topicType).toBe("OFFER");
    expect(sent.offer).toEqual({ couponCode: "BREAD2",
      redeemOnlineUrl: "https://shop.example/r",
      termsConditions: "While stocks last." });
    expect(sent.callToAction).toBeUndefined();
  });
  it("sets scheduledTime when the post is due ahead", async () => {
    const x = await linked([posts("SCHEDULED")]);
    const out = await x.publish(mkPost("text", [], "Tomorrow.", {},
      "2026-12-09T05:00:00.000Z"));
    expect(out).toMatchObject({ ok: true, scheduledFor:
      "2026-12-09T05:00:00.000Z", state: "SCHEDULED" });
    expect(body(writes(x)[0] as never).scheduledTime).toBe(
      "2026-12-09T05:00:00.000Z");
  });
  it("a repeat with the same key touches nothing", async () => {
    const x = await linked([posts()]);
    const post = mkPost("image", ["a.jpg"], "Once.");
    const a = await x.publish(post);
    const seen = x.r.seen.length;
    const b = await x.publish(post);
    expect(b).toMatchObject({ ok: true, replayed: true,
      platformPostId: a.platformPostId });
    expect(x.r.seen).toHaveLength(seen);
    expect(writes(x)).toHaveLength(1);
  });
  it("the same key for another post is a conflict", async () => {
    const x = await linked([posts()]);
    await x.publish(mkPost("text", [], "One."));
    const b = await x.publish(mkPost("text", [], "Two."));
    expect(b).toMatchObject({ ok: false, code: "idempotency-conflict" });
    expect(writes(x)).toHaveLength(1);
  });
  it("two calls at once with one key make one post", async () => {
    const x = await linked([posts()]);
    const post = mkPost("text", [], "Together.");
    const [a, b] = await Promise.all([x.publish(post), x.publish(post)]);
    expect(a.ok && b.ok).toBe(true);
    expect(writes(x)).toHaveLength(1);
  });
  it("a post Google rejected is not called published", async () => {
    const x = await linked([posts("REJECTED")]);
    const out = await x.publish(mkPost("text", [], "Nope."));
    expect(out).toMatchObject({ ok: false, code: "platform-error" });
    expect(out.message).toContain("Google said");
  });
  it("Google's refusal is final for the key; no answer may be repeated",
    async () => {
      const x = await linked([at("POST", V4, `${LOC}/localPosts`, () =>
        json(403, { error: { code: 403, status: "PERMISSION_DENIED",
          message: "The caller does not have permission" } }))]);
      const a = await x.publish(mkPost("text", [], "Denied."));
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      const b = await x.publish(mkPost("text", [], "Denied."));
      expect(b.message).toBe(a.message);
      expect(writes(x)).toHaveLength(1);
    });
});

describe("the gallery", () => {
  it("publishes a photo with a category and a description", async () => {
    const x = await linked([gallery]);
    const out = await x.publish(mkPost("image", ["a.jpg"], "The shop front",
      { target: "gallery", category: "exterior" }));
    expect(out).toMatchObject({ ok: true,
      platformPostId: `${LOC}/media/AF1Qip-9` });
    const sent = body(writes(x)[0] as never);
    expect(sent).toMatchObject({ mediaFormat: "PHOTO", description:
      "The shop front", locationAssociation: { category: "EXTERIOR" } });
  });
  it("publishes a film to the gallery by address", async () => {
    const x = await linked([gallery]);
    const out = await x.publish(mkPost("short-video", ["b.mp4"],
      undefined));
    expect(out.ok).toBe(true);
    const sent = body(writes(x)[0] as never);
    expect(sent).toMatchObject({ mediaFormat: "VIDEO",
      locationAssociation: { category: "ADDITIONAL" } });
    expect(sent.sourceUrl).toContain("b.mp4");
  });
  it("a cover photo takes no description", async () => {
    const x = await linked([gallery]);
    const out = await x.publish(mkPost("image", ["a.jpg"], "words",
      { target: "gallery", category: "COVER" }));
    expect(out).toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("refusals", () => {
  const nothing = async (post: unknown, code: string) => {
    const x = await linked([posts(), gallery]);
    const before = x.r.seen.length;
    const out = await x.publish(post);
    expect(out).toMatchObject({ ok: false, code });
    expect(x.r.seen).toHaveLength(before);
    return out;
  };
  it("a file that fails its profile is refused before any request",
    async () => {
      const x = await linked([posts()], { check: async () => ({ ok: false,
        differences: ["the picture is 100 x 100; the least is 250 x 250"] }) });
      const before = x.r.seen.length;
      const out = await x.publish(mkPost("image", ["a.jpg"], "Small."));
      expect(out).toMatchObject({ ok: false, code: "invalid-input" });
      expect(out.message).toContain("250 x 250");
      expect(x.r.seen).toHaveLength(before);
    });
  it("with no checker nothing that needs a file is sent", async () => {
    const x = await linked([posts()], { check: undefined as never });
    const out = await x.publish(mkPost("image", ["a.jpg"], "x"));
    expect(out).toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(writes(x)).toHaveLength(0);
  });
  it("with no file store nothing that needs a file is sent", async () => {
    const x = await linked([posts()], { files: undefined as never });
    const out = await x.publish(mkPost("image", ["a.jpg"], "x"));
    expect(out).toMatchObject({ ok: false, code: "operation-not-offered" });
  });
  it("a missing file is refused", async () => {
    const x = await linked([posts()], { files: files(store()) });
    const out = await x.publish(mkPost("image", ["a.jpg"], "x"));
    expect(out).toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("a film in a post is not offered", async () => {
    const out: any = await nothing(mkPost("short-video", ["b.mp4"], "x",
      { target: "post" }), "operation-not-offered");
    expect(out.message).toContain("photo");
  });
  it("a post with several files is not offered", async () => {
    await nothing(mkPost("carousel", ["a.jpg", "c.jpg"], "x"),
      "operation-not-offered");
  });
  it("stories, articles and the other kinds are not offered", async () => {
    await nothing(mkPost("story", ["a.jpg"], "x"), "operation-not-offered");
    await nothing(mkPost("article", [], "x"), "operation-not-offered");
  });
  it("a bad field refuses the whole post", async () => {
    await nothing(mkPost("text", [], "x", { ctaType: "BUY" }),
      "invalid-input");
    await nothing(mkPost("text", [], "x", { ctaType: "LEARN_MORE",
      ctaUrl: "http://insecure.example" }), "invalid-input");
    await nothing(mkPost("text", [], "x", { topic: "event" }),
      "invalid-input");
    await nothing(mkPost("text", [], "x", { topic: "event",
      eventTitle: "T", startDate: "2026-02-30", startTime: "10:00",
      endDate: "2026-03-01", endTime: "10:00" }), "invalid-input");
    await nothing(mkPost("text", [], "x", { topic: "offer",
      eventTitle: "T", startDate: "2026-12-10", startTime: "10:00",
      endDate: "2026-12-11", endTime: "10:00", ctaType: "CALL" }),
    "invalid-input");
    await nothing(mkPost("image", [], "x"), "invalid-input");
  });
  it("another client's post, another platform, no worker capability",
    async () => {
      const x = await linked([posts()]);
      const other = { ...mkPost("text", [], "x"), client: "other-shop" };
      expect(await x.publish(other)).toMatchObject({ ok: false,
        code: "client-mismatch" });
      expect(await x.publish({ ...mkPost("text", [], "x"),
        platform: "facebook" })).toMatchObject({ ok: false,
        code: "operation-not-offered" });
      const link = (x.r.connector.publish as any)(
        x.r.host.capabilities.link, CLIENT, { idempotencyKey: "key-0002-bb",
          post: mkPost("text", [], "x") });
      expect(await link).toMatchObject({ ok: false,
        code: "not-permitted" });
      expect(await x.r.connector.publish(x.worker, CLIENT, {
        idempotencyKey: "short", post: mkPost("text", [], "x") } as never))
        .toMatchObject({ ok: false, code: "invalid-input" });
      expect(writes(x)).toHaveLength(0);
    });
  it("without a link nothing is sent", async () => {
    const { rig } = await import("./kit");
    const r = rig();
    await r.ready;
    const out: any = await r.connector.publish(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "key-0003-cc", post: mkPost("text", [],
        "x") as never });
    expect(out).toMatchObject({ ok: false, code: "not-linked" });
    expect(r.seen).toHaveLength(0);
  });
});

describe("removing", () => {
  it("deletes a post or an item under the linked location, once",
    async () => {
      const x = await linked([at("DELETE", V4, new RegExp(
        `^${LOC}/(localPosts|media)/`), () => json(200, {}))]);
      const rm = (id: string, key = "key-0004-dd") => x.r.connector
        .removePost(x.worker, CLIENT, { idempotencyKey: key, platform:
          "google-business-profile", platformPostId: id }) as Promise<any>;
      expect(await rm(NAME)).toMatchObject({ ok: true, replayed: false });
      expect(await rm(NAME)).toMatchObject({ ok: true, replayed: true });
      expect(x.calls(/localPosts/)).toHaveLength(1);
      expect(await rm(`${LOC}/media/AF1Qip-9`, "key-0005-ee"))
        .toMatchObject({ ok: true });
    });
  it("refuses a name that is not under the linked location", async () => {
    const x = await linked([]);
    const before = x.r.seen.length;
    for (const id of ["accounts/9/locations/222/localPosts/abc",
      `${LOC}/localPosts/../x`, `${LOC}/reviews/abc`, "x", `${LOC}`]) {
      const out: any = await x.r.connector.removePost(x.worker, CLIENT, {
        idempotencyKey: "key-0006-ff", platform: "google-business-profile",
        platformPostId: id });
      expect(out).toMatchObject({ ok: false, code: "invalid-input" });
    }
    expect(x.r.seen).toHaveLength(before);
  });
  it("a post Google no longer has is not-found", async () => {
    const x = await linked([at("DELETE", V4, /localPosts/, () => json(404,
      { error: { code: 404, status: "NOT_FOUND", message: "gone" } }))]);
    const out: any = await x.r.connector.removePost(x.worker, CLIENT, {
      idempotencyKey: "key-0007-gg", platform: "google-business-profile",
      platformPostId: NAME });
    expect(out).toMatchObject({ ok: false, code: "not-found" });
  });
});
