// Each kind of piece published once; a repeat touches nothing; a file
// that fails the profile is refused before any request; what TikTok
// says is passed on.
import { describe, expect, it } from "vitest";
import { CLIENT, fail, mkPost, ready, server } from "./pkit";

const KEY = "key-000000000001";
const go = (x: Awaited<ReturnType<typeof ready>>, post: object,
  key = KEY) => x.r.connector.publish(x.w, CLIENT,
  { idempotencyKey: key, post } as never) as Promise<any>;

describe("film", () => {
  it("is pulled from an address, once, and a repeat touches nothing",
    async () => {
      const srv = server();
      const x = await ready(srv);
      const post = mkPost("short-video", ["film.mp4"], "A #bake");
      const a = await go(x, post);
      expect(a).toMatchObject({ ok: true, status: "published",
        platformPostId: "7312345678901234567", replayed: false });
      const init = srv.seen.inits[0]!;
      expect(init.path).toBe("/v2/post/publish/video/init/");
      expect(init.body.source_info).toMatchObject({
        source: "PULL_FROM_URL" });
      expect(init.body.source_info.video_url).toContain("film.mp4");
      expect(init.body.post_info).toMatchObject({ title: "A #bake",
        privacy_level: "SELF_ONLY", disable_comment: false,
        disable_duet: true, disable_stitch: true });
      const calls = x.r.seen.length;
      const b = await go(x, post);
      expect(b).toMatchObject({ ok: true, replayed: true,
        platformPostId: "7312345678901234567" });
      expect(x.r.seen.length).toBe(calls);
      expect(srv.seen.inits.length).toBe(1);
    });
  it("the same key for another post is refused", async () => {
    const x = await ready(server());
    await go(x, mkPost("short-video", ["film.mp4"], "one"));
    expect(await go(x, mkPost("short-video", ["film.mp4"], "two")))
      .toMatchObject({ ok: false, code: "idempotency-conflict" });
  });
  it("is sent in chunks when it is larger than 64 MB", async () => {
    const big = new Uint8Array(70_000_000);
    const srv = server();
    const x = await ready(srv, { refs: { "film.mp4": big } });
    const post = mkPost("short-video", ["film.mp4"], "big",
      { transfer: "upload" });
    const a = await go(x, post);
    expect(a.ok).toBe(true);
    expect(srv.seen.inits[0]!.body.source_info).toEqual({
      source: "FILE_UPLOAD", video_size: 70_000_000,
      chunk_size: 32_000_000, total_chunk_count: 2 });
    const ranges = srv.seen.puts.map((p) => p.headers["content-range"]);
    expect(ranges).toEqual(["bytes 0-31999999/70000000",
      "bytes 32000000-69999999/70000000"]);
    expect(srv.seen.puts.map((p) => p.body!.length)).toEqual([32e6, 38e6]);
    expect(srv.seen.puts[0]!.headers.authorization).toBeUndefined();
    expect(srv.seen.puts[0]!.headers["content-type"]).toBe("video/mp4");
  });
  it("a small film is sent whole", async () => {
    const srv = server();
    const x = await ready(srv);
    await go(x, mkPost("short-video", ["film.mp4"], "s",
      { transfer: "upload" }));
    expect(srv.seen.inits[0]!.body.source_info).toMatchObject({
      video_size: 6, chunk_size: 6, total_chunk_count: 1 });
    expect(srv.seen.puts.length).toBe(1);
  });
  it("a draft goes to the creator's inbox and waits for the holder",
    async () => {
      const srv = server({ statuses: ["SEND_TO_USER_INBOX"] });
      const x = await ready(srv);
      const a = await go(x, mkPost("short-video", ["film.mp4"], "d",
        { mode: "inbox" }));
      expect(a).toMatchObject({ ok: true,
        status: "awaiting-holder-confirmation" });
      expect(srv.seen.inits[0]!.path).toBe(
        "/v2/post/publish/inbox/video/init/");
      expect(srv.seen.inits[0]!.body.post_info).toBeUndefined();
      expect(srv.seen.creators).toBe(0);
    });
  it("passes on the AI label and the cover frame", async () => {
    const srv = server();
    const x = await ready(srv);
    const post: any = mkPost("short-video", ["film.mp4"], "x",
      { coverMs: 1500, disclosure: "own-brand" });
    post.platformFields.generatedContentLabel = true;
    await go(x, post);
    expect(srv.seen.inits[0]!.body.post_info).toMatchObject({
      is_aigc: true, video_cover_timestamp_ms: 1500,
      brand_organic_toggle: true, brand_content_toggle: false });
  });
});

describe("the AI label, as the pages (read 2026-12-20) give it", () => {
  const label = (post: any) => { post.platformFields
    .generatedContentLabel = true; return post; };
  it("a direct film: is_aigc in post_info", async () => {
    const srv = server();
    const x = await ready(srv);
    const a = await go(x, label(mkPost("short-video", ["film.mp4"], "x")));
    expect(srv.seen.inits[0]!.body.post_info.is_aigc).toBe(true);
    expect(srv.seen.inits[0]!.body.is_aigc).toBeUndefined();
    expect(a.aiLabel).toBe("sent");
  });
  it("a photo: is_aigc at the top of the body, both modes",
    async () => {
      for (const mode of ["direct", "inbox"]) {
        const srv = server();
        const x = await ready(srv);
        const a = await go(x, label(mkPost("image", ["a.jpg"], "x",
          { mode })));
        expect(srv.seen.inits[0]!.body.is_aigc).toBe(true);
        expect(srv.seen.inits[0]!.body.post_info.is_aigc).toBeUndefined();
        expect(a.aiLabel).toBe("sent");
      }
    });
  it("a draft film has no field: said so, nothing invented",
    async () => {
      const srv = server();
      const x = await ready(srv);
      const a = await go(x, label(mkPost("short-video", ["film.mp4"],
        "x", { mode: "inbox" })));
      expect(JSON.stringify(srv.seen.inits[0]!.body)).not
        .toContain("aigc");
      expect(a.aiLabel).toBe("holder-must-label");
    });
  it("no label asked: none sent", async () => {
    const srv = server();
    const x = await ready(srv);
    const a = await go(x, mkPost("short-video", ["film.mp4"], "x"));
    expect(JSON.stringify(srv.seen.inits[0]!.body)).not.toContain("aigc");
    expect(a.aiLabel).toBe("not-asked");
  });
});

describe("photos", () => {
  it("one photo, pulled, with title and description", async () => {
    const srv = server();
    const x = await ready(srv);
    const a = await go(x, mkPost("image", ["a.jpg"], "About the loaf",
      { title: "Loaf" }));
    expect(a.ok).toBe(true);
    const i = srv.seen.inits[0]!;
    expect(i.path).toBe("/v2/post/publish/content/init/");
    expect(i.body).toMatchObject({ post_mode: "DIRECT_POST",
      media_type: "PHOTO", post_info: { title: "Loaf", description:
        "About the loaf", privacy_level: "SELF_ONLY" } });
    expect(i.body.source_info.photo_images.length).toBe(1);
    expect(i.body.post_info.disable_duet).toBeUndefined();
  });
  it("several photos with a cover, and a repeat touches nothing",
    async () => {
      const srv = server();
      const x = await ready(srv);
      const p = mkPost("carousel", ["a.jpg", "b.webp", "c.jpeg"], "x",
        { coverIndex: 2 });
      expect((await go(x, p)).ok).toBe(true);
      expect(srv.seen.inits[0]!.body.source_info).toMatchObject({
        photo_cover_index: 2 });
      expect(srv.seen.inits[0]!.body.source_info.photo_images.length)
        .toBe(3);
      const n = x.r.seen.length;
      expect((await go(x, p)).replayed).toBe(true);
      expect(x.r.seen.length).toBe(n);
    });
  it("a photo draft goes to the inbox with MEDIA_UPLOAD", async () => {
    const srv = server({ statuses: ["SEND_TO_USER_INBOX"] });
    const x = await ready(srv);
    const post: any = mkPost("image", ["a.jpg"], "d", { mode: "inbox" });
    delete post.platformFields.other.privacyLevel;
    expect((await go(x, post)).status).toBe("awaiting-holder-confirmation");
    expect(srv.seen.inits[0]!.body.post_mode).toBe("MEDIA_UPLOAD");
    expect(srv.seen.inits[0]!.body.post_info.privacy_level).toBeUndefined();
  });
});

describe("refusals before any request", () => {
  const cases: [string, object][] = [
    ["a story", mkPost("story", ["film.mp4"], "x")],
    ["a text post", mkPost("text", [], "x")],
    ["no privacy", (() => { const p: any = mkPost("short-video",
      ["film.mp4"], "x"); delete p.platformFields.other.privacyLevel;
    return p; })()],
    ["no comment choice", (() => { const p: any = mkPost("image",
      ["a.jpg"], "x"); delete p.platformFields.other.allowComment;
    return p; })()],
    ["no music confirmation", mkPost("short-video", ["film.mp4"], "x",
      { musicUsageConfirmed: false })],
    ["branded and private", mkPost("short-video", ["film.mp4"], "x",
      { disclosure: "branded" })],
    ["a photo as an upload", mkPost("image", ["a.jpg"], "x",
      { transfer: "upload" })],
    ["a wrong file type", mkPost("short-video", ["film.avi"], "x")],
    ["a caption over 2200", mkPost("short-video", ["film.mp4"],
      "x".repeat(2201))],
    ["a photo title over 90", mkPost("image", ["a.jpg"], "x",
      { title: "t".repeat(91) })],
    ["36 photos", mkPost("carousel", Array.from({ length: 36 },
      (_, i) => `p${i}.jpg`), "x")],
  ];
  for (const [name, post] of cases) {
    it(`${name}`, async () => {
      const srv = server();
      const x = await ready(srv);
      const n = x.r.seen.length;
      expect(await go(x, post)).toMatchObject({ ok: false,
        code: expect.stringMatching(/invalid-input|operation-not/) });
      expect(x.r.seen.length).toBe(n);
    });
  }
  it("a file that fails its profile is refused before any request",
    async () => {
      const srv = server();
      const x = await ready(srv, { check: async () => ({ ok: false,
        differences: ["longer than 600 seconds"] }) });
      const n = x.r.seen.length;
      const a = await go(x, mkPost("short-video", ["film.mp4"], "x"));
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(a.message).toContain("longer than 600 seconds");
      expect(x.r.seen.length).toBe(n + 1); // only the creator query
      expect(srv.seen.inits.length).toBe(0);
    });
  it("with no checker or no files nothing is sent", async () => {
    const srv = server();
    const x = await ready(srv, { bare: true });
    const n = x.r.seen.length;
    expect(await go(x, mkPost("image", ["a.jpg"], "x")))
      .toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(x.r.seen.length).toBe(n + 1); // the creator query only
    expect(srv.seen.inits.length).toBe(0);
  });
});

describe("what TikTok says", () => {
  it("a privacy level not among the creator's options is refused",
    async () => {
      const srv = server({ options: ["SELF_ONLY"] });
      const x = await ready(srv);
      const a = await go(x, mkPost("short-video", ["film.mp4"], "x",
        { privacyLevel: "PUBLIC_TO_EVERYONE" }));
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(srv.seen.inits.length).toBe(0);
    });
  it("an interaction the creator turned off is refused", async () => {
    const srv = server({ creator: { comment_disabled: true } });
    const x = await ready(srv);
    expect(await go(x, mkPost("image", ["a.jpg"], "x")))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
  it("an unaudited app is told so in TikTok's words, and it is final",
    async () => {
      const srv = server();
      srv.handlers.unshift(((_r: unknown, u: URL) => u.pathname
        === "/v2/post/publish/video/init/" ? fail(403,
          "unaudited_client_can_only_post_to_private_accounts",
          "Unaudited clients can only post to a private account.")
          : undefined) as never);
      const x = await ready(srv);
      const post = mkPost("short-video", ["film.mp4"], "x");
      const a = await go(x, post);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("TikTok said:");
      expect(a.message).toContain("unaudited_client");
      const n = x.r.seen.length;
      expect(await go(x, post)).toMatchObject({ ok: false });
      expect(x.r.seen.length).toBe(n);
    });
  it("a failed post says why, in TikTok's words", async () => {
    const x = await ready(server({ statuses: ["FAILED"] }));
    const a = await go(x, mkPost("short-video", ["film.mp4"], "x"));
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toContain("file_format_check_failed");
  });
  it("a post still processing is looked at again with the same key",
    async () => {
      const srv = server({ statuses: ["PROCESSING_DOWNLOAD"] });
      const x = await ready(srv);
      const post = mkPost("short-video", ["film.mp4"], "x");
      const a = await go(x, post);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("still processing");
      expect(srv.seen.statuses).toBe(3);
      srv.state.list = ["PUBLISH_COMPLETE"];
      const b = await go(x, post);
      expect(b).toMatchObject({ ok: true, status: "published" });
      expect(srv.seen.inits.length).toBe(1);
      expect(srv.seen.creators).toBe(1);
    });
  it("a film's upload resumes from the chunk that failed", async () => {
    const big = new Uint8Array(70_000_000);
    const srv = server();
    let n = 0;
    srv.handlers.unshift(((r: any) => r.method === "PUT" && ++n === 2
      ? { status: 500, headers: {}, body: new Uint8Array() }
      : undefined) as never);
    const x = await ready(srv, { refs: { "film.mp4": big } });
    const post = mkPost("short-video", ["film.mp4"], "x",
      { transfer: "upload" });
    const a = await go(x, post);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(a.message).toContain("repeat");
    const b = await go(x, post);
    expect(b.ok).toBe(true);
    expect(srv.seen.inits.length).toBe(1);
    // chunk 1 once; chunk 2 failed unrecorded, then was sent again
    expect(srv.seen.puts.map((q) => q.headers["content-range"])).toEqual(
      ["bytes 0-31999999/70000000", "bytes 32000000-69999999/70000000"]);
  });
  it("with no public post id yet, the publish id stands in", async () => {
    const srv = server();
    srv.handlers.unshift(((r: any, u: URL) => u.pathname
      === "/v2/post/publish/status/fetch/" ? { status: 200, headers: {},
      body: new TextEncoder().encode(JSON.stringify({ data: { status:
        "PUBLISH_COMPLETE", publicaly_available_post_id: [] }, error: {
        code: "ok" } })) } : undefined) as never);
    const x = await ready(srv);
    const a = await go(x, mkPost("short-video", ["film.mp4"], "x"));
    expect(a).toMatchObject({ ok: true, platformPostId: "v_pub_1",
      postIdPending: true });
  });
});
