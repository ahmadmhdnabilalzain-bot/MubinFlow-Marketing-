import { describe, expect, it } from "vitest";
import { rig, uid } from "./kit";
const MARKETING_NONE = 0;

const plan = (r: any, over = {}) => ({ session: r.owner,
  client: r.client, id: uid(1), period: "2026-12", cardRef: "",
  documents: [{ artifact: "budget-allocation", version: 1 }],
  standingReleases: [], ...over });
async function go(r: any, over = {}, who = r.owner) {
  return r.billing.approvePlan(plan(r, { cardRef: await r.card(),
    session: who, ...over }));
}
const count = async (r: any, c: any) =>
  ((await r.host.ports.store.list(r.client, c)) as any).records.length;

describe("billing: plan approval", () => {
  it("charges the content budget in full, once, and invoices it",
    async () => {
      const r = await rig();
      const a: any = await go(r);
      expect(a).toMatchObject({ ok: true, already: false });
      expect(a.charge).toMatchObject({ amount: "1500.00",
        state: "succeeded", for: { kind: "plan", planApproval: uid(1) } });
      expect(a.charge.invoice).toMatchObject(
        { net: "1500.00", gross: "1500.00" });
      expect(a.charge.invoice.tax).toBeUndefined();
      expect(r.host.ports.payments.effects()).toBe(1);
      expect(r.books).toHaveLength(1);
      const p: any = await r.host.ports.store.get(r.client,
        "plan-approval", uid(1));
      expect(p.record.charge).toBe(a.charge.id);
      const t: any = await r.host.ports.audit.list(r.client);
      expect(t.entries.map((e: any) => e.kind)).toContain("charge");
      const inbox: any = await r.host.ports.notify.list(r.client,
        { kind: "user", userId: "u-owner-1" });
      expect(inbox.items).toHaveLength(1);
    });
  it("submitted twice: one charge, one invoice, one finance record",
    async () => {
      const r = await rig();
      await go(r);
      const b: any = await go(r);
      expect(b).toMatchObject({ ok: true, already: true });
      expect(r.host.ports.payments.effects()).toBe(1);
      expect(await count(r, "charge")).toBe(1);
      expect(await count(r, "plan-approval")).toBe(1);
      expect(r.books).toHaveLength(1);
    });
  it("a time-out then a retry: still one of each", async () => {
    const r = await rig();
    r.host.ports.payments.script(["timeout"]);
    const a: any = await go(r);
    expect(a).toMatchObject({ ok: false, code: "timeout" });
    expect(await count(r, "plan-approval")).toBe(0);
    const inbox: any = await r.host.ports.notify.list(r.client,
      { kind: "user", userId: "u-owner-1" });
    expect(inbox.items.map((x: any) => x.kind)).toContain("charge-failed");
    const b: any = await go(r);
    expect(b).toMatchObject({ ok: true, already: false });
    expect(r.host.ports.payments.effects()).toBe(1);
    expect(await count(r, "charge")).toBe(1);
    expect(r.books).toHaveLength(1);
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
      expect(r.host.ports.payments.effects()).toBe(0);
      expect(await count(r, "charge")).toBe(0);
    });
  it("a failed charge leaves no plan in force and no standing release",
    async () => {
      const r = await rig();
      r.host.ports.payments.script(["fail"]);
      const a: any = await go(r, { standingReleases:
        ["released-content-calendar-2026-12"] });
      expect(a).toMatchObject({ ok: false, code: "declined" });
      for (const c of ["plan-approval", "charge", "standing-release",
        "standing-usage"]) expect(await count(r, c)).toBe(0);
      expect(r.books).toHaveLength(0);
      const inbox: any = await r.host.ports.notify.list(r.client,
        { kind: "user", userId: "u-owner-1" });
      expect(inbox.items.map((x: any) => x.kind))
        .toContain("charge-failed");
    });
  it("refuses a plan with no budget allocation, charging nothing",
    async () => {
      const r = await rig();
      expect(await go(r, { documents: [] })).toMatchObject(
        { ok: false, code: "bad-input" });
      expect(r.host.ports.payments.effects()).toBe(0);
    });
  it("puts a tax line on the invoice once registered", async () => {
    const r = await rig({ tax: { status: "registered", number: "TRN-1",
      rate: "5" } });
    const a: any = await go(r);
    expect(a.charge.invoice).toMatchObject({ gross: "1500.00",
      net: "1428.57", tax: { rate: "5", amount: "71.43",
        number: "TRN-1" } });
  });
  it("keeps no card number anywhere", async () => {
    const r = await rig();
    const a: any = await r.billing.approvePlan(plan(r,
      { cardRef: "4242424242424242" }));
    expect(a.ok).toBe(false);
    expect(JSON.stringify(await go(r))).not.toMatch(/\d{12}/);
    void MARKETING_NONE;
  });
});

describe("billing: top-up", () => {
  const top = (r: any, over: any = {}) => ({ cardRef: "",
    session: r.owner,
    client: r.client, id: uid(6), period: "2026-12", reason: "More",
    pieces: [{ id: uid(3), estimate: 1_000_000 },
      { id: uid(4), estimate: 1_000_000 }], ...over });
  it("prices with the engine and charges once with its own key",
    async () => {
      const r = await rig();
      const cardRef = await r.card();
      const a: any = await r.billing.topUp(top(r, { cardRef }));
      expect(a).toMatchObject({ ok: true });
      expect(a.charge).toMatchObject({ amount: "22.04",
        for: { kind: "top-up", topUp: uid(6), topUpAmount: "22.04" } });
      const b: any = await r.billing.topUp(top(r, { cardRef }));
      expect(b).toMatchObject({ ok: true, already: true });
      expect(r.host.ports.payments.effects()).toBe(1);
      const t: any = await r.host.ports.store.get(r.client, "top-up",
        uid(6));
      expect(t.record.charge).toBe(a.charge.id);
    });
  it("is for the client owner alone, and not for nothing", async () => {
    const r = await rig();
    const cardRef = await r.card();
    expect(await r.billing.topUp(top(r, { cardRef, session: r.member })))
      .toMatchObject({ ok: false, code: "wrong-role" });
    expect(await r.billing.topUp(top(r, { cardRef, pieces: [] })))
      .toMatchObject({ ok: false, code: "bad-amount" });
    expect(r.host.ports.payments.effects()).toBe(0);
  });
});
