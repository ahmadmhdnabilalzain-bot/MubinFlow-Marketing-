import { describe, expect, it } from "vitest";
import { rig, uid } from "./kit";

const input = (r: any, cardRef: string, id = uid(1)) => ({
  session: r.owner, client: r.client, id, period: "2026-12-01-31d", cardRef,
  documents: [{ artifact: "budget-allocation", version: 1 }],
  standingReleases: [] });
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
const inForce = async (r: any) => ((await r.billing.planInForce(
  { client: r.client, period: "2026-12-01-31d" })) as any).inForce;

describe("a provider answer of failed", () => {
  it("tells the client, audits, and puts no plan in force", async () => {
    const r = await rig();
    r.say.charge = { state: "failed" };
    const a: any = await r.billing.approvePlan(input(r, await r.card()));
    expect(a).toMatchObject({ ok: false, code: "declined" });
    expect((await inbox(r))[0]).toMatchObject({ kind: "failure-notice" });
    const t: any = await r.host.ports.audit.list(r.client);
    expect(t.entries.map((e: any) => e.kind)).toEqual(["charge"]);
    expect(await list(r, "plan-approval")).toHaveLength(0);
    expect(await inForce(r)).toBe(false);
  });
  it("is refused when the provider took another amount", async () => {
    const r = await rig();
    r.say.charge = { amount: "1.00" };
    expect(await r.billing.approvePlan(input(r, await r.card())))
      .toMatchObject({ ok: false, code: "amount-mismatch" });
    expect(await list(r, "plan-approval")).toHaveLength(0);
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
    const a: any = await r.billing.approvePlan(input(r, card));
    expect(a).toMatchObject({ ok: false, code: "charge-pending" });
    return { r, card, charge: (await list(r, "charge"))[0] };
  }
  it("is stored as pending, with no plan in force, and the client told",
    async () => {
      const { r, card } = await pending();
      expect((await list(r, "charge")).map((c: any) => c.state))
        .toEqual(["pending"]);
      expect((await list(r, "charge"))[0].invoice).toBeUndefined();
      expect(await inForce(r)).toBe(false);
      expect((await inbox(r))[0]).toMatchObject({ kind: "to-read" });
      expect((await inbox(r))[0].refersTo[0]).toBe("charge-confirming");
      expect(await r.billing.approvePlan(input(r, card))).toMatchObject(
        { ok: false, code: "charge-pending" });
      expect(r.host.test.payments.effects()).toBe(1);
      expect(r.books).toHaveLength(0);
    });
  it("is marked succeeded by a verified event the provider confirms",
    async () => {
      const { r, charge } = await pending();
      const e: any = await send(r, { id: "ev1", type: "charge.succeeded",
        providerRef: charge.providerRef });
      expect(e).toMatchObject({ ok: true, applied: true, inForce: true });
      const c = (await list(r, "charge"))[0];
      expect(c.state).toBe("succeeded");
      expect(c.invoice.gross).toBe("1500.00");
      expect(await inForce(r)).toBe(true);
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
    r.say.read = { amount: "1400.00" };
    const e: any = await send(r, { id: "ev2", type: "charge.succeeded",
      providerRef: charge.providerRef });
    expect(e).toMatchObject({ ok: false, code: "amount-mismatch" });
    expect((await list(r, "charge"))[0].state).toBe("pending");
    expect(await inForce(r)).toBe(false);
  });
  it("stays pending when the provider does not say succeeded",
    async () => {
      const { r, charge } = await pending();
      r.say.read = { state: "pending" };
      await send(r, { id: "ev3", type: "charge.succeeded",
        providerRef: charge.providerRef });
      expect((await list(r, "charge"))[0].state).toBe("pending");
      expect(await inForce(r)).toBe(false);
    });
  it("is closed by a failed event, the client told, a new card allowed",
    async () => {
      const { r, charge } = await pending();
      const e: any = await send(r, { id: "ev4", type: "charge.failed",
        providerRef: charge.providerRef });
      expect(e).toMatchObject({ ok: true, applied: true });
      expect((await list(r, "charge"))[0].state).toBe("failed");
      expect(await list(r, "plan-approval")).toHaveLength(0);
      expect(await inForce(r)).toBe(false);
      expect((await inbox(r)).map((x: any) => x.kind))
        .toContain("failure-notice");
      delete r.say.charge;
      const other: any = await r.host.ports.payments.saveCard(r.client,
        { providerRef: "pm_demo_b2" });
      const b: any = await r.billing.approvePlan(
        input(r, other.cardRef, uid(2)));
      expect(b).toMatchObject({ ok: true, charged: true });
      expect(await inForce(r)).toBe(true);
    });
});
