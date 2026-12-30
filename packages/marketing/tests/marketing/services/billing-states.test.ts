import { describe, expect, it, vi } from "vitest";
import { rig, uid } from "./kit";
import { topUpInput } from "./paid-kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const send = (r: any, ev: any) => {
  const { type, ...rest } = ev;
  const payload = JSON.stringify({ ...rest, kind: type,
    at: "2026-12-06T09:00:00Z" });
  return r.billing.event({ payload,
    signature: r.host.test.payments.signEvent(payload) });
};
const list = async (r: any, c: string) =>
  ((await r.host.ports.store.list(r.client, c)) as any).records
    .map((x: any) => x.record);
const inbox = async (r: any) => ((await r.host.ports.notify.list(r.client,
  { kind: "user", userId: "u-owner-1", role: "client-owner" })) as any).items;
describe("a provider answer of failed", () => {
  it("tells the client and audits", async () => {
    const r = await rig();
    r.say.charge = { state: "failed" };
    const a: any = await r.billing.topUp(topUpInput(r, await r.card()));
    expect(a).toMatchObject({ ok: false, code: "declined" });
    expect((await inbox(r))[0]).toMatchObject({ kind: "failure-notice" });
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries.map((e: any) => e.kind)).toEqual(["charge"]);
  });
  it("is refused when the provider took another amount", async () => {
    const r = await rig();
    r.say.charge = { amount: "1.00" };
    expect(await r.billing.topUp(topUpInput(r, await r.card())))
      .toMatchObject({ ok: false, code: "amount-mismatch" });
    const n: any = await r.host.ports.notify.list(r.client,
      { kind: "operator" });
    expect(n.items[0].refersTo[0]).toBe("amount-mismatch");
  });
});

describe("a pending charge", () => {
  async function pending() {
    const r = await rig();
    r.say.charge = { state: "pending" };
    const card = await r.card();
    const a: any = await r.billing.topUp(topUpInput(r, card));
    expect(a).toMatchObject({ ok: false, code: "charge-pending" });
    return { r, card, charge: (await list(r, "charge"))[0] };
  }
  it("is stored as pending, not invoiced, and the client told",
    async () => {
      const { r, card } = await pending();
      expect((await list(r, "charge")).map((c: any) => c.state))
        .toEqual(["pending"]);
      expect((await list(r, "charge"))[0].invoice).toBeUndefined();
      expect((await inbox(r))[0]).toMatchObject({ kind: "to-read" });
      expect((await inbox(r))[0].refersTo[0]).toBe("charge-confirming");
      expect(await r.billing.topUp(topUpInput(r, card))).toMatchObject(
        { ok: false, code: "charge-pending" });
      expect(r.host.test.payments.effects()).toBe(1);
      expect(r.books).toHaveLength(0);
    });
  it("is marked succeeded by a verified event the provider confirms",
    async () => {
      const { r, charge } = await pending();
      const e: any = await send(r, { id: "ev1", type: "charge.succeeded",
        providerRef: charge.providerRef });
      expect(e).toMatchObject({ ok: true, applied: true });
      const c = (await list(r, "charge"))[0];
      expect(c.state).toBe("succeeded");
      expect(c.invoice.gross).toBe("20.00");
      expect(r.books).toHaveLength(1);
      expect((await inbox(r)).map((x: any) => x.refersTo[0]))
        .toContain("charged");
      expect(await send(r, { id: "ev1", type: "charge.succeeded",
        providerRef: charge.providerRef })).toMatchObject(
        { ok: true, applied: false });
      expect(r.books).toHaveLength(1);
    });
  it("stays pending when the provider's own amount differs", async () => {
    const { r, charge } = await pending();
    r.say.read = { amount: "19.00" };
    const e: any = await send(r, { id: "ev2", type: "charge.succeeded",
      providerRef: charge.providerRef });
    expect(e).toMatchObject({ ok: false, code: "amount-mismatch" });
    expect((await list(r, "charge"))[0].state).toBe("pending");
  });
  it("stays pending when the provider does not say succeeded",
    async () => {
      const { r, charge } = await pending();
      r.say.read = { state: "pending" };
      await send(r, { id: "ev3", type: "charge.succeeded",
        providerRef: charge.providerRef });
      expect((await list(r, "charge"))[0].state).toBe("pending");
    });
  it("is closed by a failed event, the client told, a new card allowed",
    async () => {
      const { r, charge } = await pending();
      const e: any = await send(r, { id: "ev4", type: "charge.failed",
        providerRef: charge.providerRef });
      expect(e).toMatchObject({ ok: true, applied: true });
      expect((await list(r, "charge"))[0].state).toBe("failed");
      expect((await inbox(r)).map((x: any) => x.kind))
        .toContain("failure-notice");
      delete r.say.charge;
      const other: any = await r.host.ports.payments.saveCard(r.client,
        { providerRef: "pm_demo_b2" });
      const b: any = await r.billing.topUp(
        topUpInput(r, other.cardRef, uid(7)));
      expect(b).toMatchObject({ ok: true, already: false });
    });
});
