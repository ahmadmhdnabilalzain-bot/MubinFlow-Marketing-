// The scripted proof: a send to five recipients, one with no consent
// and one who withdrew; a repeat with the same key sending nothing;
// a send outside hours; an unverified domain; events read back with a
// bounce and an unsubscribe; the key in no message.
import { describe, expect, it } from "vitest";
import { campaign, CLIENT, DOMAIN, fieldsOf, goodDomain, json, rec, rig }
  from "./kit";

const ok = (a: any) => {
  expect(a.ok, JSON.stringify(a)).toBe(true); return a;
};

describe("proof: send", () => {
  it("sends to the three with consent, names the two left out", async () => {
    const r = await rig();
    const a = ok(await r.email.send(r.cap, CLIENT, campaign()));
    expect(a.sent.map((s: any) => s.id)).toEqual(["amal", "bader",
      "chitra"]);
    expect(a.leftOut).toEqual([
      { id: "dev", reason: "no-consent-on-record" },
      { id: "esha", reason: "consent-withdrawn" }]);
    expect(r.posts()).toHaveLength(3);
    const f = fieldsOf(r.posts()[0] as any);
    expect(f["h:List-Unsubscribe"]).toBe("<https://demobakery.example/u/"
      + "amal>, <mailto:stop@demobakery.example>");
    expect(f["h:List-Unsubscribe-Post"]).toBe("List-Unsubscribe=One-Click");
    expect(f["html"]).toContain("https://demobakery.example/u/amal");
    expect(f["o:tag"]).toBe("eid-box");
    expect(f["o:deliver-within"]).toBe("7h0m");
  });

  it("a repeat with the same key sends nothing", async () => {
    const r = await rig();
    const c = campaign();
    const first = ok(await r.email.send(r.cap, CLIENT, c));
    const before = r.seen.length;
    const again = ok(await r.email.send(r.cap, CLIENT, c));
    expect(again.replayed).toBe(true);
    expect(again.sent).toEqual(first.sent);
    expect(r.seen.length).toBe(before);
  });

  it("refuses outside the hours, before any request", async () => {
    const r = await rig({}, {}, "2026-12-07T19:30:00.000Z");
    const a: any = await r.email.send(r.cap, CLIENT, campaign());
    expect(a).toMatchObject({ ok: false, code: "outside-hours" });
    expect(r.seen).toHaveLength(0);
  });

  it("refuses an unverified domain: no message is posted", async () => {
    const bad = goodDomain();
    bad.sending_dns_records[1] = rec("TXT", `k1._domainkey.${DOMAIN}`,
      "k=rsa; p=x", "unknown");
    const r = await rig({ domain: bad });
    const a: any = await r.email.send(r.cap, CLIENT, campaign());
    expect(a).toMatchObject({ ok: false, code: "domain-unverified" });
    expect(a.message).toContain("DKIM: invalid");
    expect(r.posts()).toHaveLength(0);
  });

  it("reads events back: a bounce and an unsubscribe", async () => {
    const t = Date.parse("2026-12-07T07:05:00Z") / 1000;
    const mk = (id: string, event: string, to: string, extra = {}) =>
      ({ id, event, timestamp: t, envelope: { targets: to },
        message: { headers: { "message-id": id + "@x" } }, ...extra });
    const r = await rig({ events: [
      mk("e1", "delivered", "amal@customers.example"),
      mk("e2", "failed", "bader@customers.example", { severity:
        "permanent", "delivery-status": { message: "no such user" } }),
      mk("e3", "unsubscribed", "chitra@customers.example"),
      mk("e4", "opened", "amal@customers.example"),
      mk("e5", "failed", "dev@customers.example", { severity:
        "temporary" })] });
    const a = ok(await r.email.readEvents(CLIENT, { domain: DOMAIN,
      from: "2026-12-07T00:00:00Z", to: "2026-12-08T00:00:00Z" }));
    expect(a.events.map((e: any) => e.kind).sort()).toEqual(["bounced",
      "deferred", "delivered", "opened", "unsubscribed"]);
    expect(a.withdrawals.map((w: any) => [w.address, w.cause]).sort())
      .toEqual([["bader@customers.example", "hard-bounce"],
        ["chitra@customers.example", "unsubscribe"]]);
    expect(a.events.find((e: any) => e.kind === "bounced").reason)
      .toBe("no such user");
  });

  it("keeps the key out of every message and every address", async () => {
    const r = await rig();
    const auth = Buffer.from(`api:${r.key}`).toString("base64");
    ok(await r.email.send(r.cap, CLIENT, campaign()));
    for (const q of r.seen) {
      expect(q.url).not.toContain(r.key);
      expect(q.url).not.toContain(auth);
      expect(q.headers["authorization"]).toBe(`Basic ${auth}`);
      expect(new TextDecoder().decode(q.body ?? new Uint8Array()))
        .not.toContain(r.key);
    }
    // A refusal that echoes the key says "[key]" instead.
    const echo = await rig();
    const b64 = Buffer.from(`api:${echo.key}`).toString("base64");
    echo.world.post = () => json(400, { message:
      `bad key ${echo.key} and ${b64}` });
    const a: any = await echo.email.send(echo.cap, CLIENT, campaign());
    const text = JSON.stringify(a);
    expect(text).toContain("Mailgun said");
    expect(text).not.toContain(echo.key);
    expect(text).not.toContain(b64);
  });
});
