import { describe, expect, it } from "vitest";
import { ORG } from "./kit";
import { mkPost, ready, UP } from "./pkit";

describe("publish: text", () => {
  it("posts words PUBLIC on the main feed, as the Page", async () => {
    const { w, publish } = await ready();
    const out = await publish(mkPost("text", [], "Fresh bread at 7"));
    expect(out).toMatchObject({ ok: true, status: "published",
      platformPostId: "urn:li:share:71" });
    expect(w.seen.posts[0]).toMatchObject({ author: ORG,
      commentary: "Fresh bread at 7", visibility: "PUBLIC",
      lifecycleState: "PUBLISHED", distribution: { feedDistribution:
        "MAIN_FEED" }, isReshareDisabledByAuthor: false });
    expect(w.seen.posts[0].content).toBeUndefined();
  });

  it("escapes reserved characters and turns #tags into templates",
    async () => {
      const { w, publish } = await ready();
      await publish(mkPost("text", [], "Buy (2) @ 5 #fresh #a_b"));
      expect(w.seen.posts[0].commentary).toBe(
        "Buy \\(2\\) \\@ 5 {hashtag|\\#|fresh} \\#a\\_b");
    });

  it("a repeat with the same key touches nothing", async () => {
    const { r, w, publish } = await ready();
    const first = await publish(mkPost("text", [], "Hello"));
    const n = r.seen.length;
    const again = await publish(mkPost("text", [], "Hello"));
    expect(again).toMatchObject({ ok: true, replayed: true,
      platformPostId: first.platformPostId });
    expect(r.seen.length).toBe(n);
    expect(w.seen.posts).toHaveLength(1);
  });

  it("the same key for another post is refused", async () => {
    const { publish } = await ready();
    await publish(mkPost("text", [], "Hello"));
    expect(await publish(mkPost("text", [], "Other")))
      .toMatchObject({ ok: false, code: "idempotency-conflict" });
  });

  it("two calls with one key at once make one post", async () => {
    const { w, publish } = await ready();
    await Promise.all([publish(mkPost("text", [], "Hi")),
      publish(mkPost("text", [], "Hi"))]);
    expect(w.seen.posts).toHaveLength(1);
  });
});

describe("publish: pictures", () => {
  it("one picture: initialise, PUT with the token, then the post",
    async () => {
      const { r, w, publish, checked } = await ready(["a.jpg"]);
      const out = await publish(mkPost("image", ["a.jpg"], "Look",
        { altText: "A loaf" }));
      expect(out.ok).toBe(true);
      expect(checked).toEqual(["a.jpg"]);
      expect(w.seen.inits[0]).toEqual({ initializeUploadRequest: {
        owner: ORG } });
      const put = w.seen.puts[0]!;
      expect(put.url.startsWith(UP)).toBe(true);
      expect(put.headers.authorization).toBe(`Bearer ${r.token}`);
      expect(w.seen.posts[0].content).toEqual({ media: {
        id: "urn:li:image:C1", altText: "A loaf" } });
    });

  it("several pictures become a multiImage post", async () => {
    const { w, publish } = await ready(["a.jpg", "b.png", "c.gif"]);
    const out = await publish(mkPost("carousel",
      ["a.jpg", "b.png", "c.gif"], "Three", { altText2: "second" }));
    expect(out.ok).toBe(true);
    expect(w.seen.posts[0].content.multiImage.images).toEqual([
      { id: "urn:li:image:C1" }, { id: "urn:li:image:C2",
        altText: "second" }, { id: "urn:li:image:C3" }]);
  });

  it("a file that fails the profile is refused before any request",
    async () => {
      const { w, r, publish } = await ready(["a.jpg"], { check: false });
      const before = r.seen.length;
      const out = await publish(mkPost("image", ["a.jpg"], "x"));
      expect(out).toMatchObject({ ok: false, code: "operation-not-offered" });
      expect(r.seen.length).toBe(before);
      expect(w.seen.posts).toHaveLength(0);
    });

  it("the checker's differences refuse the file, nothing sent",
    async () => {
      const { w, r, publish } = await ready(["a.jpg"],
        { check: ["pixels: too small"] });
      const before = r.seen.length;
      const out = await publish(mkPost("image", ["a.jpg"], "x"));
      expect(out).toMatchObject({ ok: false, code: "invalid-input" });
      expect(out.message).toContain("pixels: too small");
      expect(r.seen.length).toBe(before);
      expect(w.seen.posts).toHaveLength(0);
    });
});

describe("publish: film, document, article", () => {
  it("a film goes up in 4 MB parts with no token, then finalises",
    async () => {
      const bytes = new Uint8Array(4_194_304 + 10);
      const { r, w, publish } = await ready(["f.mp4", "c.jpg", "s.srt"],
        { bytes });
      const out = await publish(mkPost("short-video", ["f.mp4"], "Film",
        { coverFile: "c.jpg", captionsFile: "s.srt", title: "Loaf" }));
      expect(out.ok).toBe(true);
      expect(w.seen.inits[0].initializeUploadRequest).toMatchObject({
        owner: ORG, fileSizeBytes: bytes.length, uploadCaptions: true,
        uploadThumbnail: true });
      const parts = w.seen.puts.filter((q) => q.url.includes("/video/"));
      expect(parts).toHaveLength(2);
      expect(parts.map((q) => q.body!.length)).toEqual([4_194_304, 10]);
      for (const q of w.seen.other) {
        expect(q.headers.authorization).toBeUndefined();
        expect(JSON.stringify(q.headers)).not.toContain(r.token);
      }
      expect(w.seen.finals[0].finalizeUploadRequest).toMatchObject({
        video: "urn:li:video:V1", uploadToken: "tok",
        uploadedPartIds: ["etag-0", "etag-1"] });
      const thumb = w.seen.other.find((q) => q.url.includes("/thumb/"))!;
      expect(thumb.headers["media-type-family"]).toBe("STILLIMAGE");
      expect(w.seen.other.some((q) => q.url.includes("/caps/")
        && q.method === "POST")).toBe(true);
      expect(w.seen.posts[0].content).toEqual({ media: {
        id: "urn:li:video:V1", title: "Loaf" } });
    });

  it("a failed part stops the post; the repeat starts the film again",
    async () => {
      let down = true;
      const { w, publish } = await ready(["f.mp4"], { fail: () => down });
      const first = await publish(mkPost("long-video", ["f.mp4"], "F"));
      expect(first).toMatchObject({ ok: false, code: "platform-error" });
      expect(w.seen.posts).toHaveLength(0);
      down = false;
      const again = await publish(mkPost("long-video", ["f.mp4"], "F"));
      expect(again).toMatchObject({ ok: true, replayed: false });
      expect(w.seen.posts).toHaveLength(1);
    });

  it("a PDF is a document post, titled by its name", async () => {
    const { r, w, publish } = await ready(["menu.pdf"]);
    const out = await publish(mkPost("carousel", ["menu.pdf"], "Menu"));
    expect(out.ok).toBe(true);
    expect(w.seen.puts[0]!.headers.authorization)
      .toBe(`Bearer ${r.token}`);
    expect(w.seen.posts[0].content).toEqual({ media: {
      id: "urn:li:document:C1", title: "menu.pdf" } });
  });

  it("an article needs its own link and title", async () => {
    const { w, publish } = await ready(["t.png"]);
    expect(await publish(mkPost("article", [], "Read"))).toMatchObject({
      ok: false, code: "invalid-input" });
    const out = await publish(mkPost("article", ["t.png"], "Read", {
      link: "https://demo-bakery.example/post", title: "Our loaf",
      description: "Why" }), "key-0002-bbbb");
    expect(out.ok).toBe(true);
    expect(w.seen.posts[0].content).toEqual({ article: { source:
      "https://demo-bakery.example/post", title: "Our loaf",
    description: "Why", thumbnail: "urn:li:image:C1" } });
  });
});

describe("publish: what is refused, and why", () => {
  it.each(["story", "interactive", "shoppable", "customer-content"])(
    "%s is not offered", async (kind) => {
      const { r, publish } = await ready();
      const n = r.seen.length;
      expect(await publish(mkPost(kind, [], "x"))).toMatchObject({
        ok: false, code: "operation-not-offered" });
      expect(r.seen.length).toBe(n);
    });

  it("a post limited to followers is not offered", async () => {
    const { publish } = await ready();
    const out = await publish(mkPost("text", [], "x", {},
      { privacy: "followers" }));
    expect(out).toMatchObject({ ok: false, code: "operation-not-offered" });
  });

  it("a generated-content label cannot be applied, so it is refused",
    async () => {
      const { publish } = await ready();
      const out = await publish(mkPost("text", [], "x", {},
        { generatedContentLabel: true }));
      expect(out).toMatchObject({ ok: false, code: "operation-not-offered" });
    });

  it("no files option: nothing that needs a file is sent", async () => {
    const { r, publish } = await ready(["a.jpg"], { check: false });
    expect(await publish(mkPost("image", ["a.jpg"], "x")))
      .toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(r.seen.filter((q) => q.method === "PUT")).toHaveLength(0);
  });

  it("needs the worker capability and a key", async () => {
    const { r } = await ready();
    const p = mkPost("text", [], "x");
    expect(await r.connector.publish(r.host.capabilities.link as never,
      "demo-bakery", { idempotencyKey: "key-0001-aaaa", post: p } as never))
      .toMatchObject({ ok: false, code: "not-permitted" });
    expect(await r.connector.publish(r.host.capabilities.worker,
      "demo-bakery", { idempotencyKey: "k", post: p } as never))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });

  it("removes a post, once", async () => {
    const { r, w } = await ready();
    const a = { idempotencyKey: "key-0009-zzzz", platform: "linkedin",
      platformPostId: "urn:li:share:71" } as never;
    expect(await r.connector.removePost(r.host.capabilities.worker,
      "demo-bakery", a)).toMatchObject({ ok: true });
    expect(await r.connector.removePost(r.host.capabilities.worker,
      "demo-bakery", a)).toMatchObject({ ok: true, replayed: true });
    expect(w.seen.deletes).toEqual(["/rest/posts/urn:li:share:71"]);
    expect(await r.connector.removePost(r.host.capabilities.worker,
      "demo-bakery", { ...(a as object), platformPostId: "../x",
        idempotencyKey: "key-0010-zzzz" } as never))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
});
