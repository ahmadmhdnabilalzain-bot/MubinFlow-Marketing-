// Publishing: a long film and a Short, each once; a repeat with the
// same key touches nothing; a file off its profile is refused before
// any request; covers, schedules and resumed uploads.
import { describe, expect, it } from "vitest";
import {
  BYTES, empty, json, mkPost, publish, ready, ytServer, SESSION, UP, at,
  CLIENT,
} from "./wkit";

const film = mkPost("long-video", ["film.mp4"], "A day at the bakery\nMore",
  { tags: "bread,bakery shop", categoryId: "22", privacyStatus: "public" });
const body = (r: { body?: Uint8Array }) => JSON.parse(
  new TextDecoder().decode(r.body));

describe("a long film", () => {
  it("is published once; a repeat with the key touches nothing",
    async () => {
      const s = ytServer();
      const r = await ready(s.handlers, ["film.mp4"]);
      const a: any = await publish(r, film);
      expect(a).toMatchObject({ ok: true, platformPostId: "vidDemo0001",
        status: "published", privacyStatus: "public", replayed: false,
        coverSet: false });
      const start = body(s.seen.starts[0]!);
      expect(start.snippet).toMatchObject({ title: "A day at the bakery",
        categoryId: "22", tags: ["bread", "bakery shop"] });
      expect(start.status).toMatchObject({ privacyStatus: "public",
        selfDeclaredMadeForKids: false });
      const h = s.seen.starts[0]!.headers;
      expect(h["x-upload-content-length"]).toBe(String(BYTES.length));
      expect(h.authorization).toBe(`Bearer ${r.token}`);
      for (const q of r.seen) {
        expect(q.url).not.toContain(r.token);
        expect(q.headers.authorization).toBe(`Bearer ${r.token}`);
      }
      const n = r.seen.length;
      const b: any = await publish(r, film);
      expect(b).toMatchObject({ ok: true, replayed: true,
        platformPostId: "vidDemo0001" });
      expect(r.seen.length).toBe(n);
      expect(s.seen.puts).toHaveLength(1);
    });
  it("the key for another post is a conflict", async () => {
    const s = ytServer();
    const r = await ready(s.handlers, ["film.mp4"]);
    await publish(r, film);
    expect(await publish(r, { ...film, words: "Other words" }))
      .toMatchObject({ ok: false, code: "idempotency-conflict" });
  });
  it("is private unless the post says otherwise", async () => {
    const s = ytServer();
    const r = await ready(s.handlers, ["film.mp4"]);
    const p = mkPost("long-video", ["film.mp4"], "Title");
    expect(await publish(r, p)).toMatchObject({ ok: true,
      privacyStatus: "private" });
    expect(body(s.seen.starts[0]!).status.privacyStatus)
      .toBe("private");
  });
  it("the generated-content label is disclosed", async () => {
    const s = ytServer();
    const r = await ready(s.handlers, ["film.mp4"]);
    await publish(r, mkPost("long-video", ["film.mp4"], "T", {}, {
      generatedContentLabel: true }));
    expect(body(s.seen.starts[0]!).status.containsSyntheticMedia)
      .toBe(true);
  });
  it("status.containsSyntheticMedia is sent as the page names it",
    async () => {
      for (const [v, ai] of [[true, "sent"], [false, "sent"],
        [undefined, "not-asked"]] as const) {
        const s = ytServer();
        const r = await ready(s.handlers, ["film.mp4"]);
        const f = v === undefined ? {} : { generatedContentLabel: v };
        const a: any = await publish(r, mkPost("long-video",
          ["film.mp4"], "T", {}, f));
        const st = body(s.seen.starts[0]!);
        expect(st.status.containsSyntheticMedia).toBe(v);
        expect(st.snippet.containsSyntheticMedia).toBeUndefined();
        expect(a.aiLabel).toBe(ai);
      }
    });
  it("without the worker capability it is not permitted", async () => {
    const r = await ready(ytServer().handlers, ["film.mp4"]);
    expect(await r.connector.publish({} as never, CLIENT,
      { idempotencyKey: "key-12345678", post: film } as never))
      .toMatchObject({ ok: false, code: "not-permitted" });
  });
});

describe("what is refused before any request", () => {
  const cases: [string, object, string][] = [
    ["kids not said", mkPost("long-video", ["film.mp4"], "T",
      { madeForKids: "yes" }), "madeForKids"],
    ["title with an angle bracket", mkPost("long-video", ["film.mp4"],
      "a <b> title"), "title"],
    ["followers-only", mkPost("long-video", ["film.mp4"], "T", {},
      { privacy: "followers" }), "followers-only"],
    ["a past schedule", mkPost("long-video", ["film.mp4"], "T",
      { schedule: true }, {}), "dueAt"],
  ];
  for (const [name, post, why] of cases) {
    it(`${name} is refused`, async () => {
      const s = ytServer();
      const r = await ready(s.handlers, ["film.mp4"]);
      const p = name === "a past schedule"
        ? { ...post, dueAt: "2026-12-06T09:00:00.000Z" } : post;
      const a: any = await publish(r, p);
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(a.message).toContain(why);
      expect(s.seen.starts).toHaveLength(0);
    });
  }
  it("a file that fails its profile sends no request at all",
    async () => {
      const s = ytServer();
      const asked: string[] = [];
      const r = await ready(s.handlers, ["film.mp4"], { check:
        async (i) => { asked.push(i.profile); return { ok: false,
          differences: ["longer than 180 seconds"] }; } });
      const before = r.seen.length;
      const a: any = await publish(r, mkPost("short-video",
        ["film.mp4"], "A short"));
      expect(a).toMatchObject({ ok: false, code: "invalid-input" });
      expect(a.message).toContain("longer than 180 seconds");
      expect(asked).toEqual(["youtube.short"]);
      expect(r.seen.length).toBe(before);
    });
  it("with no file store nothing is sent", async () => {
    const s = ytServer();
    const r = await (await import("./kit")).rig(s.handlers);
    await (await import("./kit")).link(r);
    const a: any = await publish(r, film);
    expect(a).toMatchObject({ ok: false, code: "operation-not-offered" });
    expect(s.seen.starts).toHaveLength(0);
  });
  for (const kind of ["text", "image", "carousel", "story", "article"]) {
    it(`${kind} is not offered`, async () => {
      const s = ytServer();
      const r = await ready(s.handlers, ["p.jpg"]);
      const a: any = await publish(r, mkPost(kind, [], "Words"));
      expect(a).toMatchObject({ ok: false,
        code: "operation-not-offered" });
      expect(a.message).toContain("YouTube:");
      expect(s.seen.starts).toHaveLength(0);
    });
  }
});

describe("a Short with a cover and a schedule", () => {
  const short = mkPost("short-video", ["s.mp4"], "Quick tip",
    { coverFile: "c.jpg", schedule: true });
  it("waits for processing, sets the cover once, schedules",
    async () => {
      const s = ytServer({ processing: ["processing", "succeeded"] });
      const asked: string[] = [];
      const r = await ready(s.handlers, ["s.mp4", "c.jpg"], { check:
        async (i) => { asked.push(i.profile); return { ok: true }; } });
      const a: any = await publish(r, short);
      expect(a).toMatchObject({ ok: true, coverSet: true,
        privacyStatus: "private",
        scheduledFor: "2026-12-08T09:00:00.000Z" });
      expect(body(s.seen.starts[0]!).status).toMatchObject({
        privacyStatus: "private",
        publishAt: "2026-12-08T09:00:00.000Z" });
      expect(s.seen.looks).toBe(2);
      expect(s.seen.covers).toHaveLength(1);
      expect(s.seen.covers[0]!.searchParams.get("videoId"))
        .toBe("vidDemo0001");
      expect(asked).toContain("youtube.short-thumbnail");
      const n = r.seen.length;
      expect(await publish(r, short)).toMatchObject({ replayed: true });
      expect(r.seen.length).toBe(n);
    });
  it("a Short still processing is repeatable and never uploads twice",
    async () => {
      const s = ytServer({ processing: ["processing", "processing",
        "succeeded"] });
      const r = await ready(s.handlers, ["s.mp4", "c.jpg"],
        { polls: { max: 2, everyMs: 1 } });
      const a: any = await publish(r, short);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).toContain("repeat the call");
      expect(s.seen.covers).toHaveLength(0);
      const b: any = await publish(r, short);
      expect(b).toMatchObject({ ok: true, coverSet: true,
        platformPostId: "vidDemo0001" });
      expect(s.seen.puts).toHaveLength(1);
      expect(s.seen.starts).toHaveLength(1);
      expect(s.seen.covers).toHaveLength(1);
    });
});

describe("a broken upload", () => {
  it("is resumed from the byte YouTube says it has", async () => {
    const s = ytServer({ puts: [
      () => { throw new Error("connection reset"); },
      () => empty(308, { range: "bytes=0-3" }),
      () => json(201, { id: "vidResumed01" })] });
    const r = await ready(s.handlers, ["film.mp4"]);
    const a: any = await publish(r, film);
    expect(a).toMatchObject({ ok: true, platformPostId: "vidResumed01" });
    expect(s.seen.starts).toHaveLength(1);
    const [first, ask, rest] = s.seen.puts;
    expect(first!.body!.length).toBe(BYTES.length);
    expect(ask!.headers["content-range"]).toBe(`bytes */${BYTES.length}`);
    expect(rest!.headers["content-range"]).toBe(
      `bytes 4-${BYTES.length - 1}/${BYTES.length}`);
    expect(rest!.body!.length).toBe(BYTES.length - 4);
  });
  it("an expired session is started again", async () => {
    const s = ytServer({ puts: [() => empty(503), () => empty(404),
      () => json(201, { id: "vidAgain0001" })] });
    const r = await ready(s.handlers, ["film.mp4"]);
    const a: any = await publish(r, film);
    expect(a).toMatchObject({ ok: true, platformPostId: "vidAgain0001" });
    expect(s.seen.starts).toHaveLength(2);
  });
  it("an upload address off Google's host is not used", async () => {
    const s = ytServer();
    const r = await ready([at("POST", UP, "/upload/youtube/v3/videos",
      () => empty(200, { location: "https://evil.example/u?id=1" })),
    ...s.handlers], ["film.mp4"]);
    const a: any = await publish(r, film);
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(s.seen.puts).toHaveLength(0);
    expect(SESSION).toContain("upload_id");
  });
});
