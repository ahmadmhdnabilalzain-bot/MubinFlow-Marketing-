// The rules around a write and a read: the capability, the basis, the
// key, repeats, lost answers, 429 and a lapsed key.
import { describe, expect, it } from "vitest";
import { CLIENT, json, lead, rig, type Route } from "./kit";

const up: Route = (r, u) => u.pathname.endsWith("/batch/upsert")
  ? json(200, { results: [{ id: "1", new: false }] }) : undefined;

describe("lead write refusals", () => {
  it("needs the worker capability", async () => {
    const r = await rig(up);
    expect(await r.crm.writeLead(r.host.capabilities.adapter as never,
      CLIENT, lead())).toMatchObject({ ok: false, code: "not-permitted" });
    expect(r.seen).toHaveLength(0);
  });

  it("refuses a lead with no basis, or a thin one, unsent", async () => {
    const r = await rig(up);
    const none: any = lead(); delete none.consent;
    expect(await r.crm.writeLead(r.cap, CLIENT, none))
      .toMatchObject({ ok: false, code: "no-consent-basis" });
    for (const consent of [{ basis: "contract" },
      { basis: "legitimate-interest", note: "short" },
      { basis: "consent", how: "form" },
      { basis: "bought-list", note: "a purchased list of people" }]) {
      expect(await r.crm.writeLead(r.cap, CLIENT, lead({ consent })))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
    expect(r.seen).toHaveLength(0);
  });

  it("refuses an unknown source, a bad email and a bad key", async () => {
    const r = await rig(up);
    for (const over of [{ source: "scraped" },
      { person: { email: "no", lastName: "A" } },
      { idempotencyKey: "x" }]) {
      expect(await r.crm.writeLead(r.cap, CLIENT, lead(over)))
        .toMatchObject({ ok: false, code: "invalid-input" });
    }
    expect(r.seen).toHaveLength(0);
  });

  it("says not-connected when no key is sealed", async () => {
    const r = await rig(up, {}, ["zoho"]);
    expect(await r.crm.writeLead(r.cap, CLIENT, lead()))
      .toMatchObject({ ok: false, code: "not-connected" });
    expect(r.seen).toHaveLength(0);
  });
});

describe("keys, repeats and failures", () => {
  it("refuses one key used for another lead", async () => {
    const r = await rig(up);
    const l: any = lead();
    await r.crm.writeLead(r.cap, CLIENT, l);
    const b = await r.crm.writeLead(r.cap, CLIENT,
      { ...l, person: { ...l.person, email: "b@customers.example" } });
    expect(b).toMatchObject({ ok: false, code: "idempotency-conflict" });
    expect(r.posts()).toHaveLength(1);
  });

  it("shares one run between two calls at once", async () => {
    const r = await rig(up);
    const l = lead();
    const [a, b] = await Promise.all([
      r.crm.writeLead(r.cap, CLIENT, l), r.crm.writeLead(r.cap, CLIENT, l)]);
    expect([a.ok, b.ok]).toEqual([true, true]);
    expect(r.posts()).toHaveLength(1);
  });

  it("never resends a lost answer; the key answers outcome-unknown",
    async () => {
      const r = await rig((q, u) => u.pathname.endsWith("/batch/upsert")
        ? "throw" : undefined);
      const l = lead();
      expect(await r.crm.writeLead(r.cap, CLIENT, l))
        .toMatchObject({ ok: false, code: "outcome-unknown" });
      expect(await r.crm.writeLead(r.cap, CLIENT, l))
        .toMatchObject({ ok: false, code: "outcome-unknown" });
      expect(r.posts()).toHaveLength(1);
    });

  it("remembers a 429 and allows the same key after the wait",
    async () => {
      let n = 0;
      const r = await rig((q, u) => u.pathname.endsWith("/batch/upsert")
        ? ++n === 1 ? json(429, { message: "slow down" })
          : json(200, { results: [{ id: "5" }] }) : undefined,
      { waitMs: 60_000 });
      const l = lead();
      expect(await r.crm.writeLead(r.cap, CLIENT, l))
        .toMatchObject({ ok: false, code: "rate-limited" });
      expect(await r.crm.writeLead(r.cap, CLIENT, l))
        .toMatchObject({ ok: false, code: "rate-limited" });
      expect(r.posts()).toHaveLength(1);
      r.host.test.clock.advance(120_000);
      expect(await r.crm.writeLead(r.cap, CLIENT, l))
        .toMatchObject({ ok: true, id: "5", action: "written" });
    });

  it("maps 401 to token-lapsed and keeps the key out of words",
    async () => {
      const r = await rig(() => undefined);
      let a: any = await r.crm.readContacts(CLIENT, { provider: "hubspot" });
      expect(a).toMatchObject({ ok: false, code: "not-found" });
      const q = await rig((x, u) => json(401, { message:
        `bad ${x.headers["authorization"]}` }));
      a = await q.crm.readContacts(CLIENT, { provider: "hubspot" });
      expect(a).toMatchObject({ ok: false, code: "token-lapsed" });
      expect(JSON.stringify(a)).not.toContain(q.keys["hubspot"]);
    });

  it("refuses a lead whose upsert answer holds an error", async () => {
    const r = await rig((q, u) => u.pathname.endsWith("/batch/upsert")
      ? json(207, { results: [], errors: [{ message: "bad property" }] })
      : undefined);
    expect(await r.crm.writeLead(r.cap, CLIENT, lead()))
      .toMatchObject({ ok: false, code: "platform-error" });
  });
});
