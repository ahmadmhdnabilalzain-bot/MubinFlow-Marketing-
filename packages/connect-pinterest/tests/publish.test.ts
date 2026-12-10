// Publishing: a picture and a video once each, a repeat touching
// nothing, held until dueAt, a file off its profile refused before any
// request, every refusal of the page's limits, and resume.
import { describe, expect, it } from "vitest";
import { BYTES, BUCKET, CLIENT, START, at, healthy, json, link, mkPost,
  passing, rig, store, writer } from "./kit";

const FILES = { "a.jpg": BYTES, "b.png": BYTES, "c.mp4": BYTES,
  "d.mov": BYTES };
const COVER = "https://cdn.example.com/cover.jpg";

async function setup(o: { status?: string[]; check?: any;
  bucket?: string } = {}) {
  const w = writer(o);
  const r = rig(w.handlers, () => ({ files: store(FILES),
    check: o.check ?? passing, polls: { max: 3, everyMs: 1 } }));
  await link(r);
  const cap = r.host.capabilities.worker;
  const pub = (key: string, post: unknown, c: unknown = cap) =>
    r.connector.publish(c as never, CLIENT, { idempotencyKey: key,
      post: post as never });
  return { r, w, pub, cap };
}
const pic = (other: object = {}, words?: string, f: object = {}) =>
  mkPost("image", ["a.jpg"], words, { boardId: "300", ...other }, f);
const vid = (other: object = {}) => mkPost("short-video", ["c.mp4"],
  "Watch", { boardId: "300", coverImageUrl: COVER, ...other });

describe("a picture Pin", () => {
  it("one Pin with its fields; a repeat touches nothing", async () => {
    const { w, pub, r } = await setup();
    const p = pic({ title: "Loaves", link: "https://shop.example.com/a",
      altText: "A loaf on a board", boardSectionId: "55" },
    "Fresh at seven.", { generatedContentLabel: true });
    const a: any = await pub("key-pic-00001", p);
    expect(a).toMatchObject({ ok: true, platformPostId: "5001",
      status: "published", replayed: false });
    const before = r.seen.length;
    const b: any = await pub("key-pic-00001", p);
    expect(b).toMatchObject({ ok: true, platformPostId: "5001",
      replayed: true });
    expect(r.seen.length).toBe(before);
    expect(w.n.pins).toHaveLength(1);
    expect(w.n.pins[0]).toEqual({ board_id: "300", board_section_id: "55",
      title: "Loaves", description: "Fresh at seven.",
      link: "https://shop.example.com/a", alt_text: "A loaf on a board",
      ai_disclosures: { values: ["AI_MODIFIED"] },
      media_source: { source_type: "image_base64",
        content_type: "image/jpeg",
        data: Buffer.from(BYTES).toString("base64") } });
  });
  it("the token goes in the header only", async () => {
    const { pub, r } = await setup();
    await pub("key-pic-00002", pic());
    const calls = r.seen.filter((q) => q.url.endsWith("/v5/pins"));
    expect(calls[0]!.headers.authorization).toBe(`Bearer ${r.token}`);
    expect(r.seen.some((q) => q.url.includes(r.token))).toBe(false);
  });
  it("the same key for another post is a conflict", async () => {
    const { pub } = await setup();
    await pub("key-pic-00003", pic());
    const c: any = await pub("key-pic-00003", pic({ title: "Other" }));
    expect(c).toMatchObject({ ok: false, code: "idempotency-conflict" });
  });
});

describe("a video Pin", () => {
  it("registers, sends without Authorization, looks, then posts",
    async () => {
      const { w, pub } = await setup({ status: ["registered",
        "succeeded"] });
      const a: any = await pub("key-vid-00001", vid());
      expect(a).toMatchObject({ ok: true, platformPostId: "5001" });
      expect(w.n).toMatchObject({ registered: 1, sent: 1, looks: 2 });
      expect(w.n.sentAuth).toEqual([undefined]);
      expect(w.n.pins[0].media_source).toEqual({ source_type: "video_id",
        cover_image_url: COVER, media_id: "800" });
    });
  it("a .mov is taken too", async () => {
    const { pub } = await setup();
    const p = mkPost("short-video", ["d.mov"], "x", { boardId: "300",
      coverImageUrl: COVER });
    expect(await pub("key-vid-00002", p)).toMatchObject({ ok: true });
  });
  it("still processing: a repeat resumes, never registers twice",
    async () => {
      const { w, pub } = await setup({ status: ["registered",
        "registered", "registered", "registered", "succeeded"] });
      const a: any = await pub("key-vid-00003", vid());
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      const b: any = await pub("key-vid-00003", vid());
      expect(b).toMatchObject({ ok: true, platformPostId: "5001" });
      expect(w.n).toMatchObject({ registered: 1, sent: 1 });
      expect(w.n.pins).toHaveLength(1);
    });
  it("a failed video is Pinterest's final word", async () => {
    const { w, pub } = await setup({ status: ["failed"] });
    const a: any = await pub("key-vid-00004", vid());
    expect(a.message).toContain("Pinterest said:");
    await pub("key-vid-00004", vid());
    expect(w.n.registered).toBe(1);
  });
  it("an upload address off amazonaws.com is not used", async () => {
    const { w, pub } = await setup({ bucket: "evil.example.com" });
    const a: any = await pub("key-vid-00005", vid());
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(w.n.sent).toBe(0);
  });
  it("a video without a cover address is refused", async () => {
    const { pub } = await setup();
    const p = mkPost("short-video", ["c.mp4"], "x", { boardId: "300" });
    const a: any = await pub("key-vid-00006", p);
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("coverImageUrl");
  });
});

describe("held until dueAt", () => {
  it("sends nothing before the time, then posts once", async () => {
    const { w, pub, r } = await setup();
    const due = "2026-12-10T10:00:00.000Z";
    const p = pic({}, undefined, {}) as any;
    const held = { ...p, dueAt: due, state: "scheduled" };
    const before = r.seen.length;
    const a: any = await pub("key-held-0001", held);
    expect(a).toMatchObject({ ok: false, code: "rate-limited" });
    expect(a.message).toContain("Held until the post's dueAt");
    expect(a.message).toContain(due);
    expect(r.seen.length).toBe(before);
    r.host.test.clock.advance(61 * 60_000);
    const b: any = await pub("key-held-0001", held);
    expect(b).toMatchObject({ ok: true, platformPostId: "5001" });
    expect(w.n.pins).toHaveLength(1);
  });
  it("a refused post is refused even before its time", async () => {
    const { pub } = await setup();
    const p = { ...pic({ boardId: "x" }), dueAt: "2027-01-01T00:00:00Z" };
    expect(await pub("key-held-0002", p)).toMatchObject({
      code: "invalid-input" });
  });
});

describe("files", () => {
  it("a file off its profile is refused before any upload", async () => {
    const { w, pub, r } = await setup({ check: async () => ({ ok: false,
      differences: ["too small"] }) });
    const before = r.seen.length;
    const a: any = await pub("key-file-0001", vid());
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(a.message).toContain("too small");
    expect(r.seen.length).toBe(before);
    expect(w.n.registered).toBe(0);
  });
  it("the checker is told the kind and the platform", async () => {
    const asked: any[] = [];
    const { pub } = await setup({ check: async (i: any) => {
      asked.push([i.platform, i.kind]); return { ok: true }; } });
    await pub("key-file-0002", pic());
    expect(asked).toEqual([["pinterest", "image"]]);
  });
  it("with no checker nothing is sent", async () => {
    const w = writer();
    const r = rig(w.handlers, () => ({ files: store(FILES) }));
    await link(r);
    const a: any = await r.connector.publish(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "key-file-0003", post: pic() as never });
    expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(w.n.pins).toHaveLength(0);
  });
});

describe("refusals", () => {
  const cases: [string, any, string][] = [
    ["PNG", mkPost("image", ["b.png"], "x", { boardId: "300" }), "JPEG"],
    ["two files", mkPost("image", ["a.jpg", "a.jpg"], "x",
      { boardId: "300" }), "one picture"],
    ["carousel", mkPost("carousel", ["a.jpg"], "x", { boardId: "300" }),
      "offer no"],
    ["text only", mkPost("text", [], "x", { boardId: "300" }), "offer no"],
    ["no board", mkPost("image", ["a.jpg"], "x"), "boardId"],
    ["board not digits", pic({ boardId: "a/b" }), "boardId"],
    ["section not digits", pic({ boardSectionId: "../1" }), "digits"],
    ["description over 800", pic({}, "x".repeat(801)), "800"],
    ["title over 100", pic({ title: "t".repeat(101) }), "100"],
    ["alt over 500", pic({ altText: "a".repeat(501) }), "altText"],
    ["link not http", pic({ link: "javascript:alert(1)" }), "link"],
    ["followers only", pic({}, undefined, { privacy: "followers" }),
      "privacy"],
    ["a draft", mkPost("image", ["a.jpg"], "x", { boardId: "300" }, {},
      { state: "draft" }), "draft"],
  ];
  for (const [name, post, word] of cases) {
    it(`${name} is refused`, async () => {
      const { w, pub } = await setup();
      const a: any = await pub(`key-ref-${name.length}-${word.length}`
        .padEnd(14, "0"), post);
      expect(a).toMatchObject({ ok: false });
      expect(a.message).toContain(word);
      expect(w.n.pins).toHaveLength(0);
    });
  }
  it("the other platform, the other client, no capability", async () => {
    const { pub, r } = await setup();
    expect(await pub("key-ref-plat-01", { ...pic(), platform: "x" }))
      .toMatchObject({ code: "operation-not-offered" });
    expect(await pub("key-ref-clnt-01", { ...pic(), client: "other" }))
      .toMatchObject({ code: "client-mismatch" });
    expect(await pub("key-ref-caps-01", pic(), r.host.capabilities.link))
      .toMatchObject({ code: "not-permitted" });
    expect(await pub("short", pic())).toMatchObject({
      code: "invalid-input" });
  });
  it("words that could hold a card number are refused", async () => {
    const { pub } = await setup();
    const a: any = await pub("key-ref-card-01", pic({},
      "pay 4111 1111 1111 1111"));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("limits and errors", () => {
  it("429 waits as told and blocks calls without sending them",
    async () => {
      const h = [...healthy(), at("POST", "pins", () => json(429,
        { code: 8, message: "slow down" }, { "retry-after": "30" }))];
      const r = rig(h, () => ({ files: store(FILES), check: passing }));
      await link(r);
      const cap = r.host.capabilities.worker;
      const send = (k: string) => r.connector.publish(cap, CLIENT,
        { idempotencyKey: k, post: pic() as never });
      const a: any = await send("key-rate-0001");
      expect(a).toMatchObject({ ok: false, code: "rate-limited" });
      expect(a.message).toContain("2026-12-10T09:00:30.000Z");
      const n = r.seen.length;
      const b: any = await send("key-rate-0002");
      expect(b).toMatchObject({ ok: false, code: "rate-limited" });
      expect(r.seen.length).toBe(n);
      r.host.test.clock.advance(31_000);
      await send("key-rate-0003");
      expect(r.seen.length).toBe(n + 1);
    });
  it("401 is token-lapsed and says nothing of the token", async () => {
    const h = [...healthy(), at("POST", "pins", (_u, q) => json(401, {
      code: 2, message: `bad ${q.headers.authorization}` }))];
    const r = rig(h, () => ({ files: store(FILES), check: passing }));
    await link(r);
    const a: any = await r.connector.publish(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "key-lapse-001", post: pic() as never });
    expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
    expect(a.message).toContain("Pinterest said:");
    expect(a.message).not.toContain(r.token);
  });
  it("a final answer is kept: the repeat does not call again",
    async () => {
      const h = [...healthy(), at("POST", "pins", () => json(400,
        { code: 1, message: "bad board" }))];
      const r = rig(h, () => ({ files: store(FILES), check: passing }));
      await link(r);
      const send = () => r.connector.publish(r.host.capabilities.worker,
        CLIENT, { idempotencyKey: "key-final-001", post: pic() as never });
      await send();
      const n = r.seen.length;
      const b: any = await send();
      expect(b).toMatchObject({ ok: false, code: "platform-error" });
      expect(r.seen.length).toBe(n);
    });
  it("with no link there is no call", async () => {
    const w = writer();
    const r = rig(w.handlers, () => ({ files: store(FILES),
      check: passing }));
    const a: any = await r.connector.publish(r.host.capabilities.worker,
      CLIENT, { idempotencyKey: "key-nolink-01", post: pic() as never });
    expect(a).toMatchObject({ ok: false, code: "not-linked" });
    expect(START).toBeTruthy();
    expect(BUCKET).toBeTruthy();
  });
});

describe("remove a Pin", () => {
  it("deletes by id, once; ids that are not digits are refused",
    async () => {
      const { w, pub, r } = await setup();
      await pub("key-rm-seed-01", pic());
      const cap = r.host.capabilities.worker;
      const rm = (key: string, id: unknown, platform = "pinterest") =>
        r.connector.removePost(cap, CLIENT, { idempotencyKey: key,
          platform, platformPostId: id } as never);
      expect(await rm("key-rm-000001", "5001")).toMatchObject({
        ok: true, replayed: false });
      expect(await rm("key-rm-000001", "5001")).toMatchObject({
        ok: true, replayed: true });
      expect(w.n.deleted).toEqual(["/v5/pins/5001"]);
      expect(await rm("key-rm-000002", "5001/../1")).toMatchObject({
        code: "invalid-input" });
      expect(await rm("key-rm-000003", "5001", "x")).toMatchObject({
        code: "invalid-input" });
    });
});
