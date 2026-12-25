import { describe, expect, it, vi } from "vitest";
import { marketingBilling } from "../../../src/marketing";
import { rig, uid } from "./kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const plan = (r: any, over = {}) => ({ session: r.owner,
  client: r.client, id: uid(1), period: "2026-12-01-31d", cardRef: "",
  documents: [{ artifact: "budget-allocation", version: 1 }],
  standingReleases: [], ...over });
async function go(r: any, over: any = {}, who = r.owner) {
  return r.billing.approvePlan(plan(r, { cardRef: await r.card(),
    session: who, ...over }));
}
const count = async (r: any, c: any) =>
  ((await r.host.ports.store.list(r.client, c)) as any).records.length;
const inbox = async (r: any) => ((await r.host.ports.notify.list(r.client,
  { kind: "user", userId: "u-owner-1", role: "client-owner" })) as any).items;

describe("billing: plan approval", () => {
  it("charges the content budget in full, once, and invoices it",
    async () => {
      const r = await rig();
      const a: any = await go(r);
      expect(a).toMatchObject({ ok: true, already: false, charged: true });
      expect(a.charge).toMatchObject({ amount: "1500.00",
        state: "succeeded", for: { kind: "plan", planApproval: uid(1) } });
      expect(a.charge.invoice).toMatchObject(
        { net: "1500.00", gross: "1500.00" });
      expect(a.charge.invoice.tax).toBeUndefined();
      expect(r.host.test.payments.effects()).toBe(1);
      expect(r.books).toHaveLength(1);
      const p: any = await r.host.ports.store.get(r.client,
        "plan-approval", uid(1));
      expect(p.record.charge).toBe(a.charge.id);
      const t: any = await r.host.ports.audit.list(r.client);
      expect(t.entries.map((e: any) => e.kind)).toContain("charge");
      expect(await inbox(r)).toHaveLength(1);
      expect(await r.billing.planInForce({ client: r.client,
        period: "2026-12-01-31d" })).toMatchObject({ ok: true, inForce: true });
    });
  it("submitted twice: one charge, one invoice, one finance record",
    async () => {
      const r = await rig();
      await go(r);
      const b: any = await go(r);
      expect(b).toMatchObject({ ok: true, already: true });
      expect(r.host.test.payments.effects()).toBe(1);
      expect(await count(r, "charge")).toBe(1);
      expect(await count(r, "plan-approval")).toBe(1);
      expect(r.books).toHaveLength(1);
    });
  it("submitted three times at the same instant: still one of each",
    async () => {
      const r = await rig();
      const all: any[] = await Promise.all([go(r), go(r), go(r)]);
      expect(all.filter((x) => x.ok && !x.already)).toHaveLength(1);
      expect(all.filter((x) => !x.ok).every(
        (x) => x.code === "charge-pending")).toBe(true);
      expect(await go(r)).toMatchObject({ ok: true, already: true });
      expect(r.host.test.payments.effects()).toBe(1);
      expect(await count(r, "charge")).toBe(1);
      expect(await count(r, "plan-approval")).toBe(1);
      expect(r.books).toHaveLength(1);
    });
  it("a time-out then a retry: still one of each", async () => {
    const r = await rig();
    r.host.test.payments.script(["timeout"]);
    const a: any = await go(r);
    expect(a).toMatchObject({ ok: false, code: "timeout" });
    expect(await count(r, "plan-approval")).toBe(0);
    expect((await inbox(r))[0]).toMatchObject({ kind: "failure-notice" });
    expect((await inbox(r))[0].refersTo).toContain("charge-failed");
    const b: any = await go(r);
    expect(b).toMatchObject({ ok: true, already: false });
    expect(r.host.test.payments.effects()).toBe(1);
    expect(await count(r, "charge")).toBe(1);
    expect(r.books).toHaveLength(1);
  });
  it("a store failure after the charge: a retry records it, charges once",
    async () => {
      const r = await rig();
      const real = r.host.ports.store.transaction;
      let broken = true;
      r.ports.store = { ...r.host.ports.store,
        transaction: async (c: string, f: any) => broken
          ? { ok: false, code: "transaction-failed", message: "down" }
          : real(c, f) } as any;
      const a: any = await go(r);
      expect(a).toMatchObject({ ok: false, code: "store-failed" });
      expect(await count(r, "plan-approval")).toBe(0);
      broken = false;
      const b: any = await go(r);
      expect(b).toMatchObject({ ok: true, already: false });
      expect(r.host.test.payments.effects()).toBe(1);
      expect(await count(r, "charge")).toBe(1);
    });
  it("is refused for a member, an operator, or another client",
    async () => {
      const r = await rig();
      for (const who of [r.member, r.operator]) {
        expect(await go(r, {}, who)).toMatchObject(
          { ok: false, code: "wrong-role" });
      }
      const other = r.sign({ userId: "u-o2", name: "O", role:
        "client-owner" }, "demo-cafe");
      expect(await go(r, {}, other)).toMatchObject(
        { ok: false, code: "not-this-client" });
      expect(await go(r, {}, "no-session")).toMatchObject(
        { ok: false, code: "not-signed-in" });
      expect(r.host.test.payments.effects()).toBe(0);
      expect(await count(r, "charge")).toBe(0);
    });
  it("a failed charge leaves no plan in force and no standing release",
    async () => {
      const r = await rig();
      r.host.test.payments.script(["fail"]);
      const a: any = await go(r, { standingReleases:
        ["released-content-calendar-2026-12"] });
      expect(a).toMatchObject({ ok: false, code: "declined" });
      for (const c of ["plan-approval", "standing-release",
        "standing-usage"]) expect(await count(r, c)).toBe(0);
      const ch: any = await r.host.ports.store.list(r.client, "charge");
      expect(ch.records.map((x: any) => x.record.state))
        .toEqual(["failed"]);
      expect(r.books).toHaveLength(0);
      expect((await inbox(r))[0].refersTo).toContain("charge-failed");
      expect(await r.billing.planInForce({ client: r.client,
        period: "2026-12-01-31d" })).toMatchObject({ inForce: false });
    });
  it("refuses a plan with no budget allocation, charging nothing",
    async () => {
      const r = await rig();
      expect(await go(r, { documents: [] })).toMatchObject(
        { ok: false, code: "bad-input" });
      expect(r.host.test.payments.effects()).toBe(0);
    });
  it("charges one plan for a client and period", async () => {
    const r = await rig();
    await go(r);
    const b: any = await go(r, { id: uid(2) });
    expect(b).toMatchObject({ ok: false, code: "period-already-charged" });
    const c: any = await Promise.all([go(r, { id: uid(3) }),
      go(r, { id: uid(4) })]);
    expect(c.every((x: any) => x.code === "period-already-charged"))
      .toBe(true);
    expect(r.host.test.payments.effects()).toBe(1);
    expect(await count(r, "plan-approval")).toBe(1);
  });
  it("two different approvals at once charge once", async () => {
    const r = await rig();
    const all: any[] = await Promise.all([go(r, { id: uid(2) }),
      go(r, { id: uid(3) })]);
    expect(all.filter((x) => x.ok)).toHaveLength(1);
    expect(r.host.test.payments.effects()).toBe(1);
    expect(await count(r, "plan-approval")).toBe(1);
  });
  it("stores a zero content budget plan, in force, with no charge",
    async () => {
    const r = await rig();
    const cur: any = await r.host.ports.store.get(r.client,
      "period-budget", "2026-12-01-31d");
    await r.host.ports.store.replace(r.client, "period-budget",
      { ...cur.record, budgets: { contentCreating: "0.00",
        boostingAndOthers: "800.00" } }, cur.version);
    const a: any = await go(r);
    expect(a).toMatchObject({ ok: true, charged: false });
    expect(r.host.test.payments.effects()).toBe(0);
    expect(await count(r, "charge")).toBe(0);
    expect(r.books).toHaveLength(0);
    const p: any = await r.host.ports.store.get(r.client, "plan-approval",
      uid(1));
    expect(p.record.charge).toBeUndefined();
    expect(await r.billing.planInForce({ client: r.client,
      period: "2026-12-01-31d" })).toMatchObject({ inForce: true,
      approval: uid(1) });
    expect(await go(r)).toMatchObject({ ok: true, already: true });
    expect(await go(r, { id: uid(2) })).toMatchObject(
      { ok: false, code: "period-already-charged" });
  });
  it("puts a tax line on the invoice once registered", async () => {
    const r = await rig({ tax: { status: "registered", number: "TRN-1",
      rate: "5" } });
    const a: any = await go(r);
    expect(a.charge.invoice).toMatchObject({ gross: "1500.00",
      net: "1428.57", tax: { rate: "5", amount: "71.43",
        number: "TRN-1" } });
  });
});

describe("billing: top-up", () => {
  const top = (r: any, over: any = {}) => ({ cardRef: "",
    session: r.owner, client: r.client, id: uid(6), period: "2026-12-01-31d",
    reason: "More", pieces: [{ id: uid(3), item: "extra-card-name" },
      { id: uid(4), item: "extra-card-name" }], ...over });
  it("prices with the engine and charges once with its own key",
    async () => {
      const r = await rig();
      const cardRef = await r.card();
      const a: any = await r.billing.topUp(top(r, { cardRef }));
      expect(a).toMatchObject({ ok: true });
      expect(a.charge).toMatchObject({ amount: "20.00",
        for: { kind: "top-up", topUp: uid(6), topUpAmount: "20.00" } });
      const b: any = await r.billing.topUp(top(r, { cardRef }));
      expect(b).toMatchObject({ ok: true, already: true });
      expect(r.host.test.payments.effects()).toBe(1);
      const t: any = await r.host.ports.store.get(r.client, "top-up",
        uid(6));
      expect(t.record.charge).toBe(a.charge.id);
    });
  it("charges only what the owner's table prices: no price (4ml)",
    async () => {
      const r = await rig();
      const cardRef = await r.card();
      // a live order: the rig's own places test orders, which may use it
      const live = marketingBilling(r.ports as never,
        r.host.capabilities.billing, r.settings);
      const held: any = await live.topUp(top(r, { cardRef, pieces:
        [{ id: uid(3), item: "logo-identity" }] }));
      expect(held).toMatchObject({ ok: false, code: "no-price" });
      expect(held.message).toContain("price not set yet");
      const none: any = await r.billing.topUp(top(r, { cardRef, pieces:
        [{ id: uid(3), item: "poster-print" }] }));
      expect(none).toMatchObject({ ok: false, code: "bad-input" });
      expect(none.message).toContain("not a service of the agency");
      expect(await count(r, "top-up")).toBe(0);
      expect(r.host.test.payments.effects()).toBe(0);
    });
  it("is for the client owner alone, and not for nothing", async () => {
    const r = await rig();
    const cardRef = await r.card();
    expect(await r.billing.topUp(top(r, { cardRef, session: r.member })))
      .toMatchObject({ ok: false, code: "wrong-role" });
    expect(await r.billing.topUp(top(r, { cardRef, pieces: [] })))
      .toMatchObject({ ok: false, code: "bad-input" });
    expect(await r.billing.topUp(top(r, { cardRef, pieces:
      [{ id: uid(3), item: "email-marketing" }] }))).toMatchObject(
      { ok: false, code: "bad-input" });
    expect(r.host.test.payments.effects()).toBe(0);
  });
  it("fixes its price when first asked: a retry uses the stored one",
    async () => {
      const r = await rig();
      const cardRef = await r.card();
      r.host.test.payments.script(["timeout"]);
      const a: any = await r.billing.topUp(top(r, { cardRef }));
      expect(a).toMatchObject({ ok: false, code: "timeout" });
      const t: any = await r.host.ports.store.get(r.client, "top-up",
        uid(6));
      expect(t.record).toMatchObject({ amount: "20.00" });
      expect(t.record.charge).toBeUndefined();
      const b: any = await r.billing.topUp(top(r, { cardRef, pieces:
        [{ id: uid(3), item: "website" }] }));
      expect(b).toMatchObject({ ok: true });
      expect(b.charge.amount).toBe("20.00");
      expect(r.host.test.payments.effects()).toBe(1);
    });
  it("never asks for a rate: a price is not worked from cost", async () => {
    const r = await rig();
    const cardRef = await r.card();
    await r.billing.topUp(top(r, { cardRef }));
    let asked = 0;
    r.ports.rates = { rateOn: async (d: string) => {
      asked++; return r.host.ports.rates.rateOn(d);
    } } as any;
    const b: any = await r.billing.topUp(top(r, { cardRef }));
    expect(b).toMatchObject({ ok: true, already: true });
    expect(asked).toBe(0);
  });
  it("gives each of three at once its own invoice number", async () => {
    const r = await rig();
    const cardRef = await r.card();
    const all: any[] = await Promise.all([6, 7, 8].map((n) =>
      r.billing.topUp(top(r, { cardRef, id: uid(n) }))));
    expect(all.every((x) => x.ok)).toBe(true);
    const numbers = all.map((x) => x.charge.invoice.number);
    expect(new Set(numbers).size).toBe(3);
    expect(await count(r, "charge")).toBe(3);
  });
});

describe("billing: card data", () => {
  it("refuses a card number in any free text, before anything is kept",
    async () => {
      const r = await rig();
      const cardRef = await r.card();
      const bad = "4111 1111 1111 1111";
      const t = await r.billing.topUp({ session: r.owner,
        client: r.client, id: uid(6), period: "2026-12-01-31d", cardRef,
        reason: bad, pieces: [{ id: uid(3), item: "extra-card-name" }] });
      expect(t).toMatchObject({ ok: false, code: "card-number-refused" });
      expect(await count(r, "top-up")).toBe(0);
      const c = await r.meter.recordCost({ client: r.client,
        source: { type: "viewer", id: uid(9) }, provider: "4111-1111-1111-1111",
        cost: 1 });
      expect(c).toMatchObject({ ok: false, code: "bad-input" });
      expect(await count(r, "cost-entry")).toBe(0);
      expect(r.host.test.payments.effects()).toBe(0);
      const p: any = await r.billing.approvePlan(plan(r,
        { cardRef: "4242424242424242" }));
      expect(p).toMatchObject({ ok: false, code: "bad-input" });
      expect(r.host.test.payments.effects()).toBe(0);
    });
});
