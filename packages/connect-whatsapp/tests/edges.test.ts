// Refusals, limits and the acts-once rule at their edges.
import { describe, expect, it } from "vitest";
import { estimate } from "../src";
import {
  CLIENT, START, healthy, hook, input, json, person, rig, sends, signed,
} from "./kit";

const one = (over = {}) => input({ recipients: [
  person("+971500000001")], ...over });

describe("who may write, and with what", () => {
  it("a send without the worker capability is refused", async () => {
    const r = await rig();
    const a: any = await r.wa.send({} as any, CLIENT, input());
    expect(a).toMatchObject({ ok: false, code: "not-permitted" });
    expect(r.seen).toHaveLength(0);
  });
  it("no sealed token: not-connected, naming the secret", async () => {
    const r = await rig(healthy, { account: async () => ({
      tokenRef: "missing-ref", businessAccountId: "1001",
      phoneNumberId: "2002" }) });
    const a: any = await r.wa.send(r.cap, CLIENT, one());
    expect(a).toMatchObject({ ok: false, code: "not-connected" });
    expect(a.message).toContain("missing-ref");
    expect(r.seen).toHaveLength(0);
  });
  it("no account for the client: not-connected", async () => {
    const r = await rig(healthy, { account: async () => undefined });
    expect((await r.wa.health(CLIENT) as any).code)
      .toBe("not-connected");
  });
});

describe("acts once", () => {
  it("a key for another call is a conflict", async () => {
    const r = await rig();
    await r.wa.send(r.cap, CLIENT, one());
    const a: any = await r.wa.send(r.cap, CLIENT, one({
      template: { name: "spring_offer", language: "en" },
      recipients: [person("+971500000002")] }));
    expect(a).toMatchObject({ ok: false, code: "idempotency-conflict" });
  });
  it("no answer is unknown and is never sent again", async () => {
    let calls = 0;
    const r = await rig([healthy[0]!, (q, u) => {
      if (q.method === "POST" && u.pathname.endsWith("/messages")) {
        calls += 1; throw new Error("socket closed");
      }
      return undefined;
    }]);
    const a: any = await r.wa.send(r.cap, CLIENT, one());
    expect(a.unknown).toEqual([{ phone: "+971500000001" }]);
    const b: any = await r.wa.send(r.cap, CLIENT, one());
    expect(b.unknown).toEqual([{ phone: "+971500000001" }]);
    expect(calls).toBe(1);
  });
  it("a limit stops the batch; the key can try the rest later",
    async () => {
      let limited = true;
      const r = await rig([healthy[0]!, (q, u) => q.method === "POST"
        && u.pathname.endsWith("/messages") && limited
        ? json(400, { error: { code: 130429, message: "throughput" } })
        : undefined, ...healthy]);
      const a: any = await r.wa.send(r.cap, CLIENT, input());
      expect(a.sent).toHaveLength(0);
      expect(a.notAttempted).toHaveLength(3);
      expect(sends(r.seen)).toHaveLength(1);
      limited = false;
      r.host.test.clock.advance(61_000);
      const b: any = await r.wa.send(r.cap, CLIENT, input());
      expect(b.sent).toHaveLength(3);
    });
  it("a template is created once", async () => {
    const r = await rig([...healthy, (q, u) => q.method === "POST"
      && u.pathname.endsWith("/message_templates") ? json(200, {
        id: "555", status: "PENDING", category: "MARKETING" })
      : undefined]);
    const i = { idempotencyKey: "t1", name: "autumn_offer", language:
      "en", category: "MARKETING" as const, components: [{ type: "BODY",
      text: "Hi {{1}}", example: { body_text: [["Amal"]] } }] };
    const a: any = await r.wa.createTemplate(r.cap, CLIENT, i);
    expect(a).toMatchObject({ ok: true, id: "555", status: "PENDING" });
    const b: any = await r.wa.createTemplate(r.cap, CLIENT, i);
    expect(b.replayed).toBe(true);
    expect(r.seen.filter((x) => x.method === "POST")).toHaveLength(1);
  });
});

describe("hours, frequency, purpose", () => {
  it("the weekly cap leaves a person out", async () => {
    const r = await rig();
    const rules = { weeklyCap: 1 };
    await r.wa.send(r.cap, CLIENT, one({ rules }));
    const b: any = await r.wa.send(r.cap, CLIENT, one({ rules,
      idempotencyKey: "campaign-2" }));
    expect(b.leftOut).toEqual([{ phone: "+971500000001",
      why: "weekly-cap" }]);
    r.host.test.clock.advance(8 * 86_400_000 + 3_600_000 * 20);
    const c: any = await r.wa.send(r.cap, CLIENT, one({ rules,
      idempotencyKey: "campaign-3" }));
    expect(c.sent).toHaveLength(1);
  });
  it("utility consent does not allow marketing; utility may go at night",
    async () => {
      const r = await rig();
      const a: any = await r.wa.send(r.cap, CLIENT, one({ recipients: [
        person("+971500000001", { purpose: "utility" })] }));
      expect(a.leftOut[0].why).toBe("wrong-purpose");
      r.host.test.clock.advance(10 * 3_600_000);
      const b: any = await r.wa.send(r.cap, CLIENT, {
        ...one({ idempotencyKey: "u1" }), template: {
          name: "booking_reminder", language: "en" },
        recipients: [{ phone: "+971500000001", params: ["Amal"],
          consent: person("+971500000001").consent! }] });
      expect(b.sent).toHaveLength(1);
    });
  it("the wrong number of values is refused for that person",
    async () => {
      const r = await rig();
      const a: any = await r.wa.send(r.cap, CLIENT, one({ recipients: [
        { phone: "+971500000001", params: ["only one"],
          consent: person("+971500000001").consent! }] }));
      expect(a.refused[0].code).toBe("invalid-input");
      expect(sends(r.seen)).toHaveLength(0);
    });
});

describe("the service window", () => {
  const inbound = (ts: number) => signed(hook("messages", { messages: [
    { from: "971500000001", type: "text", timestamp: String(ts),
      text: { body: "hello" } }] }));
  const t0 = Date.parse(START) / 1000;
  it("a reply goes only while the window is open", async () => {
    const r = await rig();
    const q = { idempotencyKey: "r1", phone: "+971500000001",
      text: "Yes, we open at 8." };
    expect(await r.wa.reply(r.cap, CLIENT, q)).toMatchObject({
      ok: false, code: "window-closed" });
    const c = inbound(t0);
    await r.wa.callback(CLIENT, c.raw, c.sig);
    const a: any = await r.wa.reply(r.cap, CLIENT, q);
    expect(a.ok).toBe(true);
    expect(sends(r.seen)).toHaveLength(1);
    r.host.test.clock.advance(25 * 3_600_000);
    expect(await r.wa.reply(r.cap, CLIENT, { ...q, idempotencyKey: "r2" }))
      .toMatchObject({ ok: false, code: "window-closed" });
  });
});

describe("account facts and cost", () => {
  it("quality and limit are read back, and cap a batch", async () => {
    const r = await rig();
    const h: any = await r.wa.health(CLIENT);
    expect(h.health).toMatchObject({ quality: "GREEN",
      messagingLimit: "TIER_250", limitPeople: 250 });
    const many = Array.from({ length: 251 }, (_, k) =>
      person(`+97150${String(1_000_000 + k)}`));
    const a: any = await r.wa.send(r.cap, CLIENT, input({
      recipients: many }));
    expect(a).toMatchObject({ ok: false, code: "rate-limited" });
  });
  it("an estimate needs a fresh, addressed table", () => {
    const rates = { address: "https://example.test/rates.csv",
      readOn: "2026-12-07", currency: "AED",
      perMessage: { marketing: 1, utility: 0.5 } };
    expect(estimate({ rates, today: "2026-12-08", maxAgeDays: 30,
      marketing: 10, utility: 4 })).toMatchObject({ ok: true,
      total: 12 });
    expect(estimate({ rates, today: "2027-02-01", maxAgeDays: 30,
      marketing: 1, utility: 0 })).toMatchObject({ ok: false,
      code: "stale-estimate" });
  });
  it("the set-up check answers with the token", async () => {
    const r = await rig();
    expect(await r.wa.verifyChallenge({ "hub.mode": "subscribe",
      "hub.verify_token": "verify-me", "hub.challenge": "42" }))
      .toEqual({ ok: true, challenge: "42" });
    expect(await r.wa.verifyChallenge({ "hub.mode": "subscribe",
      "hub.verify_token": "wrong", "hub.challenge": "42" }))
      .toEqual({ ok: false });
  });
});
