// A rate-limit answer is honoured, and no token is ever in a message
// or an address.
import { describe, expect, it } from "vitest";
import {
  at, CLIENT, empty, files, healthy, json, link, mkPost, rig,
} from "./kit";
import { ready } from "./pkit";

describe("rate limits", () => {
  it("a 429 holds every call until 00:00 UTC, as the rate page says",
    async () => {
      let throttled = true;
      const { r, publish } = await ready();
      void r;
      const r2 = rig([at("POST", "posts", () => throttled ? json(429, {
        message: "Resource level throttle limit for calls to this "
          + "resource is reached.", status: 429 }) : empty(201, {
        "x-restli-id": "urn:li:share:5" })), ...healthy()]);
      await link(r2);
      const post = (key: string) => r2.connector.publish(
        r2.host.capabilities.worker, CLIENT, { idempotencyKey: key,
          post: mkPost("text", [], "Hi") } as never) as Promise<any>;
      const first = await post("key-0001-aaaa");
      expect(first).toMatchObject({ ok: false, code: "rate-limited" });
      expect(first.message).toContain("2026-12-08T00:00:00.000Z");
      const n = r2.seen.length;
      throttled = false;
      // Held: refused at once, nothing sent.
      expect(await post("key-0001-aaaa")).toMatchObject({ ok: false,
        code: "rate-limited" });
      expect(r2.seen.length).toBe(n);
      // Past midnight the same key goes through.
      r2.host.test.clock.advance(16 * 3_600_000);
      expect(await post("key-0001-aaaa")).toMatchObject({ ok: true });
      void publish;
    });

  it("a throttled comment is held for a minute only", async () => {
    let throttled = true;
    const r = rig([at("GET", "posts", () => json(200, { elements: [{
      id: "urn:li:share:9" }] })),
    at("GET", /^socialActions\/urn:li:share:9\/comments$/, () =>
      throttled ? json(429, { message: "Comment create throttled: "
        + "creation rate limit exceeded for member", status: 429 })
        : json(200, { elements: [] })), ...healthy()]);
    await link(r);
    expect(await r.connector.listConversations(CLIENT, "linkedin"))
      .toMatchObject({ ok: false, code: "rate-limited" });
    throttled = false;
    r.host.test.clock.advance(61_000);
    expect(await r.connector.listConversations(CLIENT, "linkedin"))
      .toMatchObject({ ok: true, conversations: [] });
  });
});

describe("tokens stay out", () => {
  it("scrubs the token from LinkedIn's words and every address",
    async () => {
      const r = rig();
      const echo = rig([(q) => json(403, { message: `no access for `
        + `${q.headers.authorization?.slice(7)}`, status: 403,
      serviceErrorCode: 100 })]);
      const out: any = await link(echo);
      expect(out.ok).toBe(false);
      expect(JSON.stringify(out)).not.toContain(echo.token);
      expect(out.message).toContain("[token]");
      expect(out.message).toContain("LinkedIn said:");
      void r;
    });

  it("no request carries the token outside the header", async () => {
    const { r, publish } = await ready(["a.jpg"]);
    await publish(mkPost("image", ["a.jpg"], "x"));
    for (const q of r.seen) {
      expect(q.url).not.toContain(r.token);
      expect(new TextDecoder().decode(q.body)).not.toContain(r.token);
    }
    const state = JSON.stringify(await r.connector.accountState(CLIENT,
      "linkedin"));
    expect(state).not.toContain(r.token);
  });

  it("an address LinkedIn gives that is not its own is not followed",
    async () => {
      const r = rig([...healthy(), at("POST", "images", () => json(200, {
        value: { uploadUrl: "https://evil.example/put", image:
          "urn:li:image:C1" } }))], () => ({ files: files(undefined, "a.jpg"),
        check: async () => ({ ok: true as const }) }));
      await link(r);
      const out: any = await r.connector.publish(
        r.host.capabilities.worker, CLIENT, { idempotencyKey:
          "key-0001-aaaa", post: mkPost("image", ["a.jpg"], "x") } as never);
      expect(out).toMatchObject({ ok: false, code: "platform-error" });
      expect(r.seen.some((q) => q.url.includes("evil"))).toBe(false);
    });
});

describe("what is not offered", () => {
  it("refuses campaigns, audiences, spend and call-backs", async () => {
    const { r } = await ready();
    const w = r.host.capabilities.worker;
    const c = r.connector as any;
    for (const [m, args] of [["createCampaign", [w, CLIENT, {}]],
      ["boost", [w, CLIENT, {}]], ["readSpend", [CLIENT, {}]],
      ["handleCallback", ["linkedin", {}]]] as const) {
      expect(await c[m](...args)).toMatchObject({ ok: false,
        code: "operation-not-offered" });
    }
  });
  it("names its capability records, the not-offered ones too",
    async () => {
      const { r } = await ready();
      const c: any = await r.connector.capabilities(CLIENT, "linkedin");
      const ops = c.capabilities.map((x: any) => `${x.operation}:`
        + `${x.offered}`);
      expect(ops).toContain("publish:true");
      expect(ops).toContain("boost:false");
      for (const x of c.capabilities.filter((y: any) => y.offered)) {
        expect(x.source.date).toBe("2026-12-07");
      }
    });
});
