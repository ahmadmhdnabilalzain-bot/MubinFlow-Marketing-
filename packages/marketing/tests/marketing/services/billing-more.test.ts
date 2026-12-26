import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { rig, uid } from "./kit";
import { paidOrder, topUpInput } from "./paid-kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

export async function paid(more: object = {}) {
  const r = await rig(more);
  const a: any = await r.billing.topUp(topUpInput(r, await r.card()));
  return { r, charge: a.charge };
}
const stored = async (r: any, c: any) => ((await r.host.ports.store.get(
  r.client, "charge", c.id)) as any).record;

describe("billing: no refund, no credit (LEDGER 4no)", () => {
  it("has no call that gives money back", async () => {
    const { r } = await paid();
    const names = Object.keys(r.billing);
    expect(names.filter((n) => /refund|credit|reverse|void|giveback/i
      .test(n))).toEqual([]);
    expect((r.billing as any).refund).toBeUndefined();
  });
  it("records a provider's own reversal as a notice, not an act",
    async () => {
      const { r, charge } = await paid();
      r.host.test.payments.providerReverses(charge.providerRef, "10.00");
      const payload = JSON.stringify({ id: "evt_rev", kind: "charge.refunded",
        providerRef: charge.providerRef, at: "2026-12-06T09:00:00Z" });
      const a: any = await r.billing.event({ payload,
        signature: r.host.test.payments.signEvent(payload) });
      expect(a).toMatchObject({ ok: true, applied: true,
        notice: "reversed-by-provider" });
      expect((await stored(r, charge)).state).toBe("succeeded");
      const p: any = await r.meter.position({ client: r.client,
        period: "2026-12-01-31d" });
      expect(p.position.charged).toBe("20.00");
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
        ["charge-disagrees", "charge-disputed", "reversed-by-provider"]);
      expect((await stored(r, charge)).state).toBe("succeeded");
    });
  it("trusts the stored charge, not the provider or the event, for the amount",
    async () => {
      const { r, charge } = await paid();
      r.say.read = { amount: "1.00" };
      const a = await send(r, { ...ev(charge, "evt_9"), amount: "1.00" });
      expect(a).toMatchObject({ ok: false, code: "amount-mismatch" });
      expect(await advice(r)).toContain("amount-mismatch");
      expect((await stored(r, charge)).amount).toBe("20.00");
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
    const r = await rig();
    await paidOrder(r);
    const ask = () => r.billing.renewal({ client: r.client,
      period: "2026-12-01-31d", daysBefore: 5 });
    expect(await ask()).toMatchObject({ ok: true, sent: false });
    r.host.test.clock.set("2026-12-27T09:00:00.000Z");
    expect(await ask()).toMatchObject({ ok: true, sent: true });
    expect(await ask()).toMatchObject({ ok: true, sent: false });
    const n: any = await r.host.ports.notify.list(r.client,
      { kind: "user", userId: "u-owner-1", role: "client-owner" });
    expect(n.items.filter((x: any) => x.refersTo[0] === "month-ends"))
      .toHaveLength(1);
    expect(r.host.test.payments.effects()).toBe(0);
  });
  it("has no one to tell before a first payment", async () => {
    const r = await rig();
    r.host.test.clock.set("2026-12-30T09:00:00.000Z");
    expect(await r.billing.renewal({ client: r.client, period: "2026-12-01-31d",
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
    const taking = (texts: [string, string][]) => texts
      .filter(([, text]) => bad.test(text)).map(([name]) => name);
    expect(files.length).toBeGreaterThan(5);
    expect(taking([["a.ts", "card: { cardNumber: string }"],
      ["b.ts", "cardToken: string"]])).toEqual(["a.ts"]);
    expect(taking(files.map((f) =>
      [f, readFileSync(new URL(f, dir), "utf8")]))).toEqual([]);
  });
});
