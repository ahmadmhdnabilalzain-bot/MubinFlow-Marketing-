import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rig, uid } from "./kit";

export async function paid(more: object = {}) {
  const r = await rig(more);
  const cardRef = await r.card();
  const a: any = await r.billing.approvePlan({ session: r.owner,
    client: r.client, id: uid(1), period: "2026-12", cardRef,
    documents: [{ artifact: "budget-allocation", version: 1 }],
    standingReleases: [] });
  return { r, charge: a.charge };
}
const refund = (r: any, c: any, over = {}) => r.billing.refund({
  session: r.operator, client: r.client, charge: c.id, amount: "100.00",
  reason: "Plan changed", creditNote: "CN-2026-0001", ...over });
const stored = async (r: any, c: any) => ((await r.host.ports.store.get(
  r.client, "charge", c.id)) as any).record;

describe("billing: refunds", () => {
  it("keeps a partial refund as one of a list, the charge still paid",
    async () => {
      const { r, charge } = await paid();
      const a: any = await refund(r, charge);
      expect(a.ok).toBe(true);
      expect(a.charge.state).toBe("succeeded");
      expect(a.charge.refunds).toHaveLength(1);
      expect(a.charge.refunds[0]).toMatchObject({ amount: "100.00",
        reason: "Plan changed", creditNote: "CN-2026-0001",
        by: { role: "operator" } });
      const p: any = await r.meter.position({ client: r.client,
        period: "2026-12" });
      expect(p.position.charged).toBe("1400.00");
      expect(r.books).toHaveLength(2);
    });
  it("lets a further refund follow, and marks it refunded at the sum",
    async () => {
      const { r, charge } = await paid();
      await refund(r, charge);
      const b: any = await refund(r, charge, { amount: "1000.00",
        creditNote: "CN-2" });
      expect(b.charge.state).toBe("succeeded");
      expect(await refund(r, charge, { amount: "400.01" })).toMatchObject(
        { ok: false, code: "above-charge" });
      const c: any = await refund(r, charge, { amount: "400.00",
        creditNote: "CN-3" });
      expect(c.charge.state).toBe("refunded");
      expect(c.charge.refunds).toHaveLength(3);
      expect(await refund(r, charge)).toMatchObject(
        { ok: false, code: "not-refundable" });
      const p: any = await r.meter.position({ client: r.client,
        period: "2026-12" });
      expect(p.position.charged).toBe("0.00");
      expect(r.host.test.payments.effects()).toBe(4);
    });
  it("refuses anyone but an operator", async () => {
    const { r, charge } = await paid();
    for (const session of [r.owner, r.member, "none"]) {
      expect(await refund(r, charge, { session })).toMatchObject(
        { ok: false });
    }
    expect(await refund(r, charge, { session: r.owner })).toMatchObject(
      { code: "wrong-role" });
    expect(r.host.test.payments.effects()).toBe(1);
  });
  it("refuses more than the charge, and a missing reason", async () => {
    const { r, charge } = await paid();
    expect(await refund(r, charge, { amount: "1500.01" })).toMatchObject(
      { ok: false, code: "above-charge" });
    expect(await refund(r, charge, { reason: "" })).toMatchObject(
      { ok: false, code: "bad-input" });
    expect(await refund(r, charge, { charge: uid(77) })).toMatchObject(
      { ok: false, code: "not-found" });
    expect(await refund(r, charge, { reason: "card 4111 1111 1111 1111" }))
      .toMatchObject({ ok: false, code: "card-number-refused" });
    expect(await refund(r, charge, { creditNote: "4111-1111-1111-1111" }))
      .toMatchObject({ ok: false, code: "card-number-refused" });
    expect(r.host.test.payments.effects()).toBe(1);
  });
  describe("when the store fails after the provider refunded", () => {
    async function broken() {
      const x = await paid();
      const real = x.r.host.ports.store.replace;
      let down = true;
      x.r.ports.store = { ...x.r.host.ports.store,
        replace: async (...a: any[]) => down
          ? { ok: false, code: "invalid-record", message: "down" }
          : (real as any)(...a) } as any;
      expect(await refund(x.r, x.charge)).toMatchObject(
        { ok: false, code: "store-failed" });
      expect(x.r.host.test.payments.effects()).toBe(2);
      return { ...x, up: () => { down = false; } };
    }
    it("completes the record at the same amount, refunding once",
      async () => {
        const { r, charge, up } = await broken();
        up();
        const a: any = await refund(r, charge);
        expect(a.ok).toBe(true);
        expect(r.host.test.payments.effects()).toBe(2);
        expect((await stored(r, charge)).refunds).toHaveLength(1);
      });
    it("refuses another amount, and says it is half recorded",
      async () => {
        const { r, charge, up } = await broken();
        up();
        const a: any = await refund(r, charge, { amount: "50.00" });
        expect(a).toMatchObject({ ok: false, code: "half-recorded" });
        expect(a.message).toMatch(/half|not yet recorded/);
        expect(r.host.test.payments.effects()).toBe(2);
        expect((await stored(r, charge)).refunds).toHaveLength(0);
      });
  });
});

describe("billing: provider events", () => {
  const AT = "2026-12-06T09:00:00Z";
  const send = (r: any, ev: any, sig?: string) => {
    const { amount: _a, type, ...rest } = ev;
    const payload = JSON.stringify(type === undefined ? ev
      : { ...rest, kind: type, at: AT });
    return r.billing.event({ payload,
      signature: sig ?? r.host.test.payments.signEvent(payload) });
  };
  const ev = (c: any, id: string, type = "charge.succeeded") =>
    ({ id, type, providerRef: c.providerRef });
  const advice = async (r: any) => ((await r.host.ports.notify.list(
    r.client, { kind: "operator" })) as any).items
    .map((x: any) => x.refersTo[0]);
  it("refuses a wrong signature and changes nothing", async () => {
    const { r, charge } = await paid();
    const a = await send(r, ev(charge, "evt_1"), "0".repeat(64));
    expect(a).toMatchObject({ ok: false, code: "bad-signature" });
    expect(await send(r, { nope: 1 })).toMatchObject({ ok: false });
    const l: any = await r.host.ports.store.list(r.client,
      "processed-event");
    expect(l.records).toHaveLength(0);
  });
  it("applies a repeated event once, by a stored record", async () => {
    const { r, charge } = await paid();
    expect(await send(r, ev(charge, "evt_1"))).toMatchObject(
      { ok: true, applied: true, notice: null });
    expect(await send(r, ev(charge, "evt_1"))).toMatchObject(
      { ok: true, applied: false });
    const l: any = await r.host.ports.store.get(r.client,
      "processed-event", "evt_1");
    expect(l.record).toMatchObject({ kind: "charge.succeeded",
      effect: "none", providerRef: charge.providerRef });
  });
  it("applies the same event three times at once only once",
    async () => {
      const { r, charge } = await paid();
      const all: any[] = await Promise.all([1, 2, 3].map(() =>
        send(r, ev(charge, "evt_2", "dispute.opened"))));
      expect(all.filter((x) => x.applied)).toHaveLength(1);
      expect((await advice(r)).filter((x: string) =>
        x === "charge-disputed")).toHaveLength(1);
    });
  it("never changes a paid charge's money state from an event",
    async () => {
      const { r, charge } = await paid();
      for (const [id, type] of [["e2", "dispute.opened"],
        ["e3", "charge.failed"], ["e4", "charge.refunded"]]) {
        const e = ev(charge, id as string, type as string);
        expect(await send(r, e)).toMatchObject(
          { ok: true, applied: true });
      }
      expect((await advice(r)).sort()).toEqual(
        ["charge-disagrees", "charge-disputed", "refund-outside"]);
      expect((await stored(r, charge)).state).toBe("succeeded");
    });
  it("trusts the stored charge, not the provider or the event, for the amount",
    async () => {
      const { r, charge } = await paid();
      r.say.read = { amount: "1.00" };
      const a = await send(r, { ...ev(charge, "evt_9"), amount: "1.00" });
      expect(a).toMatchObject({ ok: false, code: "amount-mismatch" });
      expect(await advice(r)).toContain("amount-mismatch");
      expect((await stored(r, charge)).amount).toBe("1500.00");
      expect(await send(r, { ...ev(charge, "evt_9") })).toMatchObject(
        { ok: true, applied: false });
    });
  it("refuses an event for a charge nobody holds", async () => {
    const { r } = await paid();
    expect(await send(r, { id: "e", type: "charge.succeeded",
      providerRef: "ch_none" })).toMatchObject(
      { ok: false, code: "unknown-charge" });
    expect(await send(r, { id: "e", type: "charge.paid",
      providerRef: "ch_none" })).toMatchObject(
      { ok: false, code: "bad-event" });
  });
});

describe("billing: renewal", () => {
  it("notices at the stated days, once, and charges nothing", async () => {
    const { r } = await paid();
    const ask = () => r.billing.renewal({ client: r.client,
      period: "2026-12", daysBefore: 5 });
    expect(await ask()).toMatchObject({ ok: true, sent: false });
    r.host.test.clock.set("2026-12-27T09:00:00.000Z");
    expect(await ask()).toMatchObject({ ok: true, sent: true });
    expect(await ask()).toMatchObject({ ok: true, sent: false });
    const n: any = await r.host.ports.notify.list(r.client,
      { kind: "user", userId: "u-owner-1", role: "client-owner" });
    expect(n.items.filter((x: any) => x.kind === "to-approve"))
      .toHaveLength(1);
    expect(r.host.test.payments.effects()).toBe(1);
  });
  it("has no one to tell before a first approval", async () => {
    const r = await rig();
    r.host.test.clock.set("2026-12-30T09:00:00.000Z");
    expect(await r.billing.renewal({ client: r.client, period: "2026-12",
      daysBefore: 5 })).toMatchObject({ ok: false, code: "no-owner" });
  });
});

describe("no float holds money", () => {
  const dir = new URL("../../../src/marketing/services/", import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith(".ts"));
  it("has no float arithmetic on money in the services", () => {
    expect(files.length).toBeGreaterThan(5);
    const bad = new RegExp("parseFloat|toFixed|\\bNumber\\(\\s*[\\w.]*"
      + "(amount|money|gross|net|tax|cost|price|budget|refund|aed)"
      + "|Math\\.round\\([^)]*\\*\\s*100", "i");
    for (const f of files) {
      const text = readFileSync(new URL(f, dir), "utf8");
      text.split("\n").forEach((line, i) => {
        if (line.trim().startsWith("//")) return;
        expect(bad.test(line), `${f}:${i + 1}: ${line}`).toBe(false);
      });
    }
  });
  it("takes no card number, expiry or code in its inputs", () => {
    const bad = /\b(cardNumber|expiry|cvv|cvc|securityCode)\b/;
    for (const f of files) {
      const text = readFileSync(new URL(f, dir), "utf8");
      expect(text).not.toMatch(bad);
    }
  });
});
