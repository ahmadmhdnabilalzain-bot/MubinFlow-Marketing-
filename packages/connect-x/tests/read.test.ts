// Reading figures, rate limits, and tokens kept out of every message.
import { describe, expect, it } from "vitest";
import { at, CLIENT, healthy, json, link, rig } from "./kit";

const TL = "2/users/4242/tweets";
const span = { platform: "x" as const, from: "2026-11-20",
  to: "2026-12-06" };

describe("results", () => {
  it("a missing figure is shown as not given, never 0", async () => {
    const r = rig([...healthy(), at("GET", TL, () => json(200, {
      data: [{ id: "11", created_at: "2026-12-01T10:00:00.000Z",
        public_metrics: { like_count: 4, reply_count: 1, repost_count: 2,
          quote_count: 0, bookmark_count: 3 } }],
      meta: { result_count: 1 } }))]);
    await link(r);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.ok).toBe(true);
    const d = a.answer.data;
    expect(d.posts[0]).toMatchObject({ id: "11", likes: 4, reposts: 2,
      quotes: 0, notGiven: ["impressions"] });
    expect(d.posts[0]).not.toHaveProperty("impressions");
    expect(d.notRead).toContainEqual({ what: "impressions of post 11",
      why: "X did not give it" });
    expect(d.account).toMatchObject({ followers: 120, posts: 77 });
    expect(d.notRead.map((n: any) => n.what)).toContain(
      "audience figures");
    expect(d.account).not.toHaveProperty("media");
  });
  it("pages with a strict cursor, and stops at its cap", async () => {
    const pages: string[] = [];
    const r = rig([...healthy(), at("GET", TL, (u) => {
      pages.push(u.searchParams.get("pagination_token") ?? "-");
      return json(200, { data: [{ id: String(pages.length),
        public_metrics: {} }], meta: { next_token: "TOK" +
        pages.length } });
    })]);
    await link(r);
    const a: any = await r.connector.read(CLIENT, { client: CLIENT,
      platform: "x", question: "results", from: "2026-11-20",
      to: "2026-12-06", params: { maxPosts: "3" } });
    expect(a.ok).toBe(true);
    expect(a.answer.data.posts).toHaveLength(3);
    expect(pages).toEqual(["-", "TOK1", "TOK2"]);
    expect(a.answer.data.postsComplete).toBe(false);
  });
  it("a hostile cursor or id is never sent on", async () => {
    const r = rig([...healthy(), at("GET", TL, () => json(200, {
      data: [{ id: "../me", public_metrics: {} }],
      meta: { next_token: "a b&c" } }))]);
    await link(r);
    const a: any = await r.connector.readResults(CLIENT, span);
    expect(a.answer.data.posts).toHaveLength(0);
    expect(r.seen.filter((x) => x.url.includes(TL))).toHaveLength(1);
  });
  it("audiences and a span over 90 days are refused", async () => {
    const r = rig();
    await link(r);
    expect(await r.connector.read(CLIENT, { client: CLIENT, platform:
      "x", question: "audiences" })).toMatchObject({ ok: false,
      code: "operation-not-offered" });
    expect(await r.connector.readResults(CLIENT, { ...span, from:
      "2026-01-01" })).toMatchObject({ ok: false, code: "invalid-input" });
  });
});

describe("limits and secrets", () => {
  it("honours a 429: refuses without sending until the time comes",
    async () => {
      let hits = 0;
      const r = rig([...healthy(), at("GET", TL, () => {
        hits += 1;
        return hits === 1 ? json(429, { title: "Too Many Requests",
          detail: "Rate limit exceeded" }, { "retry-after": "120" })
          : json(200, { data: [], meta: {} });
      })]);
      await link(r);
      const a: any = await r.connector.readResults(CLIENT, span);
      expect(a).toMatchObject({ ok: false, code: "rate-limited" });
      expect(a.message).toContain("2026-12-07T09:02:00.000Z");
      const sent = r.seen.length;
      const b: any = await r.connector.readResults(CLIENT, span);
      expect(b).toMatchObject({ ok: false, code: "rate-limited" });
      expect(r.seen.length).toBe(sent);
      r.host.test.clock.advance(121_000);
      expect((await r.connector.readResults(CLIENT, span) as any).ok)
        .toBe(true);
    });
  it("reads the wait from x-rate-limit-reset when no retry-after",
    async () => {
      const r = rig([...healthy(), at("GET", TL, () => json(429, {}, {
        "x-rate-limit-reset": String(Date.parse(
          "2026-12-07T09:10:00.000Z") / 1000) }))]);
      await link(r);
      const a: any = await r.connector.readResults(CLIENT, span);
      expect(a.message).toContain("2026-12-07T09:10:00.000Z");
    });
  it("a token echoed by X never reaches a message or a record",
    async () => {
      let tok = "";
      const r = rig([...healthy(), at("GET", TL, (_u, req) => {
        tok = req.headers.authorization!.slice(7);
        return json(403, { title: "Forbidden", detail:
          `bad ${tok} here` });
      })]);
      await link(r);
      const a: any = await r.connector.readResults(CLIENT, span);
      expect(a.ok).toBe(false);
      expect(tok).toBe(r.token);
      expect(a.message).toContain("[token]");
      expect(JSON.stringify(a)).not.toContain(r.token);
      const rec = await r.host.ports.store.get(CLIENT, "connection", "x");
      expect(JSON.stringify(rec)).not.toContain(r.token);
      for (const q of r.seen) expect(q.url).not.toContain(r.token);
    });
  it("a 401 is a lapsed token; an answer-less call is a refusal",
    async () => {
      const r = rig([...healthy(), at("GET", TL, () => json(401, {
        title: "Unauthorized" }))]);
      await link(r);
      expect(await r.connector.readResults(CLIENT, span)).toMatchObject({
        ok: false, code: "token-lapsed" });
      const q = rig([...healthy(), at("GET", TL, () => {
        throw new Error("reset by " + q.token);
      })]);
      await link(q);
      const a: any = await q.connector.readResults(CLIENT, span);
      expect(a).toMatchObject({ ok: false, code: "platform-error" });
      expect(a.message).not.toContain(q.token);
    });
  it("with no link it says so; with no key it names the secret",
    async () => {
      const r = rig();
      expect(await r.connector.readResults(CLIENT, span))
        .toMatchObject({ ok: false, code: "not-linked" });
      const s = rig();
      expect(await s.signIn.address(CLIENT, { redirectUri:
        "https://app.example.com/cb" })).toMatchObject({ ok: false,
        code: "not-linked" });
    });
});
