import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rig, uid } from "./kit";

async function paid() {
  const r = await rig();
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

describe("billing: refunds", () => {
  it("lets the operator refund, with a reason and a credit note",
    async () => {
      const { r, charge } = await paid();
      const a: any = await refund(r, charge);
      expect(a.ok).toBe(true);
      expect(a.charge).toMatchObject({ state: "refunded", refund: {
        amount: "100.00", reason: "Plan changed",
        creditNote: "CN-2026-0001", by: { role: "operator" } } });
      const s: any = await r.host.ports.store.get(r.client, "charge",
        charge.id);
      expect(s.record.refund.creditNote).toBe("CN-2026-0001");
      expect(r.books).toHaveLength(2);
      expect(await refund(r, charge)).toMatchObject(
        { ok: false, code: "not-refundable" });
      expect(r.host.ports.payments.effects()).toBe(2);
    });
  it("refuses anyone but an operator", async () => {
    const { r, charge } = await paid();
    for (const session of [r.owner, r.member, "none"]) {
      expect(await refund(r, charge, { session })).toMatchObject(
        { ok: false });
    }
    expect(await refund(r, charge, { session: r.owner })).toMatchObject(
      { code: "wrong-role" });
    expect(r.host.ports.payments.effects()).toBe(1);
  });
  it("refuses more than the charge, and a missing reason", async () => {
    const { r, charge } = await paid();
    expect(await refund(r, charge, { amount: "1500.01" })).toMatchObject(
      { ok: false, code: "above-charge" });
    expect(await refund(r, charge, { reason: "" })).toMatchObject(
      { ok: false, code: "bad-input" });
    expect(await refund(r, charge, { charge: uid(77) })).toMatchObject(
      { ok: false, code: "not-found" });
    expect(r.host.ports.payments.effects()).toBe(1);
  });
});

describe("billing: provider events", () => {
  const send = (r: any, ev: object, sig?: string) => {
    const payload = JSON.stringify(ev);
    return r.billing.event({ payload,
      signature: sig ?? r.host.ports.payments.signEvent(payload) });
  };
  const ev = (c: any, id: string, type = "charge.succeeded") =>
    ({ id, type, providerRef: c.providerRef });
  it("refuses a wrong signature and changes nothing", async () => {
    const { r, charge } = await paid();
    const a = await send(r, ev(charge, "evt_1"), "0".repeat(64));
    expect(a).toMatchObject({ ok: false, code: "bad-signature" });
    expect(await send(r, { nope: 1 })).toMatchObject({ ok: false });
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries).toHaveLength(1);
  });
  it("applies a repeated event once", async () => {
    const { r, charge } = await paid();
    expect(await send(r, ev(charge, "evt_1"))).toMatchObject(
      { ok: true, applied: true, notice: null });
    expect(await send(r, ev(charge, "evt_1"))).toMatchObject(
      { ok: true, applied: false });
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries).toHaveLength(2);
  });
  it("tells the operator of a dispute or a failure it did not store",
    async () => {
      const { r, charge } = await paid();
      for (const [id, type] of [["e2", "charge.disputed"],
        ["e3", "charge.failed"], ["e4", "charge.refunded"]]) {
        const e = ev(charge, id as string, type as string);
        expect(await send(r, e)).toMatchObject(
          { ok: true, applied: true });
      }
      const n: any = await r.host.ports.notify.list(r.client,
        { kind: "operator" });
      expect(n.items.map((x: any) => x.kind).sort()).toEqual(
        ["charge-disagrees", "charge-disputed", "refund-outside"]);
      const s: any = await r.host.ports.store.get(r.client, "charge",
        charge.id);
      expect(s.record.state).toBe("succeeded");
    });
  it("trusts the stored charge, not the event, for the amount",
    async () => {
      const { r, charge } = await paid();
      const s: any = await r.host.ports.store.get(r.client, "charge",
        charge.id);
      const odd = { ...s.record, amount: "1400.00",
        for: { ...s.record.for, contentCreatingBudget: "1400.00" },
        invoice: { ...s.record.invoice, net: "1400.00",
          gross: "1400.00" } };
      await r.host.ports.store.replace(r.client, "charge", odd, s.version);
      const a = await send(r, { ...ev(charge, "evt_9"), amount: "1.00" });
      expect(a).toMatchObject({ ok: false, code: "amount-mismatch" });
      const n: any = await r.host.ports.notify.list(r.client,
        { kind: "operator" });
      expect(n.items.map((x: any) => x.kind)).toContain("amount-mismatch");
      const t: any = await r.host.ports.store.get(r.client, "charge",
        charge.id);
      expect(t.record.amount).toBe("1400.00");
    });
  it("refuses an event for a charge nobody holds", async () => {
    const { r } = await paid();
    expect(await send(r, { id: "e", type: "charge.succeeded",
      providerRef: "ch_none" })).toMatchObject(
      { ok: false, code: "unknown-charge" });
  });
});

describe("billing: renewal", () => {
  it("notices at the stated days, once, and charges nothing", async () => {
    const { r } = await paid();
    const ask = () => r.billing.renewal({ client: r.client,
      period: "2026-12", daysBefore: 5 });
    expect(await ask()).toMatchObject({ ok: true, sent: false });
    r.host.ports.clock.set("2026-12-27T09:00:00.000Z");
    expect(await ask()).toMatchObject({ ok: true, sent: true });
    expect(await ask()).toMatchObject({ ok: true, sent: false });
    const n: any = await r.host.ports.notify.list(r.client,
      { kind: "user", userId: "u-owner-1" });
    expect(n.items.filter((x: any) => x.kind === "renewal-due"))
      .toHaveLength(1);
    expect(r.host.ports.payments.effects()).toBe(1);
  });
  it("has no one to tell before a first approval", async () => {
    const r = await rig();
    r.host.ports.clock.set("2026-12-30T09:00:00.000Z");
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
    for (const f of files) {
      const text = readFileSync(new URL(f, dir), "utf8");
      expect(text).not.toMatch(/cardNumber|expiry|cvv|cvc|securityCode/i);
    }
  });
});
