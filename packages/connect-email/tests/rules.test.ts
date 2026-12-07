// The rules around a send: who is refused, what is never retried,
// what is read from the lists, and what the guard refuses.
import { describe, expect, it } from "vitest";
import { campaign, CLIENT, DOMAIN, json, rig } from "./kit";

const ok = (a: any) => {
  expect(a.ok, JSON.stringify(a)).toBe(true); return a;
};

describe("consent and lists", () => {
  it("refuses a list with no source, or a bought one, whole", async () => {
    const r = await rig();
    for (const listSource of ["purchased", "", "rented-list"]) {
      const a: any = await r.email.send(r.cap, CLIENT,
        campaign({ listSource }));
      expect(a).toMatchObject({ ok: false, code: "list-refused" });
    }
    expect(r.seen).toHaveLength(0);
  });

  it("leaves out an address on Mailgun's lists", async () => {
    const r = await rig({ lists: {
      unsubscribes: [{ address: "AMAL@customers.example", tags: ["*"],
        created_at: "Mon, 01 Dec 2026 08:00:00 UTC" }],
      bounces: [{ address: "bader@customers.example", code: "550",
        error: "no mailbox", created_at: "Mon, 01 Dec 2026 08:00:00 UTC" }],
      complaints: [] } });
    const a = ok(await r.email.send(r.cap, CLIENT, campaign()));
    expect(a.sent.map((s: any) => s.id)).toEqual(["chitra"]);
    expect(a.leftOut.map((l: any) => l.reason)).toEqual([
      "suppressed-unsubscribe", "suppressed-hard-bounce",
      "no-consent-on-record", "consent-withdrawn"]);
  });

  it("holds a weekly cap per recipient across sends", async () => {
    const r = await rig();
    ok(await r.email.send(r.cap, CLIENT, campaign({ weeklyCap: 1 })));
    const b = ok(await r.email.send(r.cap, CLIENT,
      campaign({ weeklyCap: 1 })));
    expect(b.sent).toEqual([]);
    expect(b.leftOut.filter((l: any) => l.reason ===
      "weekly-cap-reached")).toHaveLength(3);
    expect(r.posts()).toHaveLength(3);
  });

  it("refuses a body with no visible unsubscribe link", async () => {
    const r = await rig();
    const a: any = await r.email.send(r.cap, CLIENT,
      campaign({ html: "<p>Hi</p>" }));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
    expect(r.seen).toHaveLength(0);
  });

  it("refuses a from address off the sending domain", async () => {
    const r = await rig();
    const a: any = await r.email.send(r.cap, CLIENT,
      campaign({ from: { address: "x@other.example" } }));
    expect(a).toMatchObject({ ok: false, code: "invalid-input" });
  });

  it("refuses a sandbox domain, and a missing DMARC", async () => {
    const sb = await rig();
    (sb.world.domain as any).domain.type = "sandbox";
    expect(await sb.email.send(sb.cap, CLIENT, campaign()))
      .toMatchObject({ ok: false, code: "domain-unverified" });
    const nd = await rig({}, { dns: async () => [] });
    expect(await nd.email.send(nd.cap, CLIENT, campaign()))
      .toMatchObject({ ok: false, code: "domain-unverified" });
    const nr = await rig({}, { dns: undefined as never });
    const a: any = await nr.email.checkDomain(CLIENT, { domain: DOMAIN });
    expect(a.judgement.dmarc.status).toBe("not-checked");
    expect(a.judgement.verified).toBe(false);
  });

  it("judges a good domain verified, with the policy", async () => {
    const r = await rig();
    const a = ok(await r.email.checkDomain(CLIENT, { domain: DOMAIN }));
    expect(a.judgement).toMatchObject({ verified: true,
      dmarc: { status: "ok", detail: "p=none" } });
  });
});

describe("acting once", () => {
  it("never sends again when an answer was lost", async () => {
    const r = await rig({ post: (to) =>
      to.startsWith("bader") ? "throw" : undefined });
    const c = campaign();
    const a = ok(await r.email.send(r.cap, CLIENT, c));
    expect(a.unknown).toEqual(["bader"]);
    expect(a.sent.map((s: any) => s.id)).toEqual(["amal", "chitra"]);
    const again = ok(await r.email.send(r.cap, CLIENT, c));
    expect(again.replayed).toBe(true);
    expect(r.posts()).toHaveLength(3);
  });

  it("goes on after a 429 and posts only what is left", async () => {
    const r = await rig({ post: (to) => to.startsWith("bader")
      ? json(429, { message: "slow down" }) : undefined });
    const c = campaign();
    const a: any = await r.email.send(r.cap, CLIENT, c);
    expect(a).toMatchObject({ ok: false, code: "rate-limited" });
    expect(a.message).toContain("1 sent so far");
    const during: any = await r.email.send(r.cap, CLIENT, c);
    expect(during.code).toBe("rate-limited");
    expect(r.posts()).toHaveLength(2);
    delete (r.world as any).post;
    r.host.test.clock.advance(120_000);
    const done = ok(await r.email.send(r.cap, CLIENT, c));
    expect(done.sent.map((s: any) => s.id)).toEqual(["amal", "bader",
      "chitra"]);
    expect(r.posts()).toHaveLength(4);
  });

  it("shares one run between calls with one key at once", async () => {
    const r = await rig();
    const c = campaign();
    const [a, b] = await Promise.all([
      r.email.send(r.cap, CLIENT, c), r.email.send(r.cap, CLIENT, c)]);
    ok(a); ok(b);
    expect(r.posts()).toHaveLength(3);
  });

  it("refuses a key used for something else", async () => {
    const r = await rig();
    const c = campaign();
    ok(await r.email.send(r.cap, CLIENT, c));
    const a: any = await r.email.send(r.cap, CLIENT,
      { ...c, subject: "Another" });
    expect(a.code).toBe("idempotency-conflict");
  });

  it("holds a refusal of Mailgun's as final for that person", async () => {
    const r = await rig({ post: (to) => to.startsWith("amal")
      ? json(400, { message: "invalid recipient" }) : undefined });
    const a = ok(await r.email.send(r.cap, CLIENT, campaign()));
    expect(a.refused).toEqual([{ id: "amal",
      reason: "Mailgun said: HTTP 400 invalid recipient" }]);
    expect(a.sent).toHaveLength(2);
  });
});

describe("the guard", () => {
  it("needs the worker capability and a key", async () => {
    const r = await rig();
    expect(await r.email.send({}, CLIENT, campaign()))
      .toMatchObject({ ok: false, code: "not-permitted" });
    expect(await r.email.send(r.cap, CLIENT,
      campaign({ idempotencyKey: "x" }))).toMatchObject({
      ok: false, code: "invalid-input" });
    expect(r.seen).toHaveLength(0);
  });

  it("refuses not-connected with no key, naming what is missing",
    async () => {
      const r = await rig();
      const a: any = await r.email.send(r.cap, "demo-other", campaign());
      expect(a).toMatchObject({ ok: false, code: "not-connected" });
      expect(a.message).toContain("secret reference");
      expect(r.seen).toHaveLength(0);
    });

  it("passes a refused key as token-lapsed, scrubbed", async () => {
    const r = await rig();
    r.world.post = () => json(401, { message: `Forbidden ${r.key}` });
    const a: any = await r.email.send(r.cap, CLIENT, campaign());
    expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
    expect(a.message).toContain("Mailgun said: HTTP 401 Forbidden [key]");
    // Nothing is marked sent or unknown: a repeat may try again.
    delete (r.world as any).post;
    expect(ok(await r.email.send(r.cap, CLIENT, { ...campaign(),
      idempotencyKey: "x".repeat(10) })).sent).toHaveLength(3);
  });

  it("follows no next page off Mailgun's own host", async () => {
    const r = await rig({ lists: { bounces: [{ address: "x@y.example",
      code: "550", error: "e", created_at: "Mon, 01 Dec 2026 08:00:00 UTC"
    }] }, paging: { next: "https://evil.example/v3/x/bounces?page=2" } });
    const a: any = await r.email.send(r.cap, CLIENT, campaign());
    expect(a).toMatchObject({ ok: false, code: "platform-error" });
    expect(r.seen.some((q) => q.url.includes("evil.example"))).toBe(false);
    expect(r.posts()).toHaveLength(0);
  });
});

describe("reads and regions", () => {
  it("reads event times in seconds or nanoseconds", async () => {
    const t = Date.parse("2026-12-07T07:05:00Z") / 1000;
    const mk = (id: string, ts: number) => ({ id, event: "delivered",
      timestamp: ts, envelope: { targets: "a@b.example" } });
    const r = await rig({ events: [mk("e1", t), mk("e2", t * 1e9)] });
    const a = ok(await r.email.readEvents(CLIENT, { domain: DOMAIN,
      from: "2026-12-07T00:00:00Z", to: "2026-12-08T00:00:00Z" }));
    expect(a.events.map((e: any) => e.at)).toEqual(
      ["2026-12-07T07:05:00.000Z", "2026-12-07T07:05:00.000Z"]);
  });

  it("uses the EU host when asked, and refuses a bad domain", async () => {
    const r = await rig({}, { region: "eu" });
    ok(await r.email.checkDomain(CLIENT, { domain: DOMAIN }));
    expect(r.seen[0]?.url.startsWith("https://api.eu.mailgun.net/"))
      .toBe(true);
    expect(await r.email.checkDomain(CLIENT, { domain: "a/../b" }))
      .toMatchObject({ ok: false, code: "invalid-input" });
  });
});
