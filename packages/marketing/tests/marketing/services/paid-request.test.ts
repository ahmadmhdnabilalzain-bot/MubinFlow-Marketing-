// The paid request (LEDGER 4no, 4ea): sealed at payment, create-only,
// and what delivery reads. Each rule fails when it is broken.
import { describe, expect, it, vi } from "vitest";
import { marketingBilling } from "../../../src/marketing";
import { marketingDeliveryReadsPaid }
  from "../../../src/marketing/services/paid-request";
import { rig, uid } from "./kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

const HASH = "c".repeat(64);
const scope = { markName: "Demo", languages: ["en", "ar"],
  usageList: ["card", "sign"], colours: ["#112233"] };
const sheet = { workMicros: 10_000_000, roundMicros: 2_000_000,
  sheetDate: "2026-12-11", lines: [{ label: "logo routes", count: 2 }] };

async function paid() {
  const r = await rig();
  const billing = marketingBilling(r.ports, r.host.capabilities.billing,
    r.settings, { dryOrders: true, serviceTerms: () => ({ version: "svc-1",
      wordingHash: HASH }) });
  const e: any = await billing.orderEstimate({ session: r.owner,
    client: r.client, id: uid(10), route: "logo", inquiry: "brief-1",
    scope, sheet });
  await billing.orderService({ session: r.owner, client: r.client,
    id: uid(10), cardRef: await r.card(),
    expectedPrice: e.order.estimate.price, termsAccepted: true,
    termsHash: HASH });
  const store = r.host.ports.store;
  const sealed = async () => (await store.get(r.client, "paid-request",
    uid(10))) as any;
  const order = async () => (await store.get(r.client, "service-order",
    uid(10))) as any;
  const move = (to: string) => billing.orderMove({ session: r.operator,
    client: r.client, order: uid(10), to });
  return { r, store, sealed, order, move };
}

describe("the paid request is sealed at payment", () => {
  it("holds the selection, the request and a hash", async () => {
    const { sealed } = await paid();
    const s = await sealed();
    expect(s.ok).toBe(true);
    expect(s.record).toMatchObject({ order: uid(10), route: "logo",
      inquiry: "brief-1", price: "1500.00", termsHash: HASH,
      lines: [{ label: "logo routes", count: 2 }] });
    expect(s.record.sha256).toMatch(/^[0-9a-f]{64}$/);
  });
  it("is never replaced and never removed", async () => {
    const { r, store, sealed } = await paid();
    const s = await sealed();
    const edited = { ...s.record, price: "1.00" };
    expect(await store.replace(r.client, "paid-request", edited,
      s.version)).toMatchObject({ ok: false });
    expect(await store.remove(r.client, "paid-request", uid(10),
      s.version)).toMatchObject({ ok: false });
    expect((await sealed()).record.price).toBe("1500.00");
  });
});

describe("delivery reads the paid record", () => {
  it("delivers an order that matches what was paid for", async () => {
    const { move } = await paid();
    expect(await move("working")).toMatchObject({ ok: true });
    expect(await move("delivered")).toMatchObject({ ok: true });
  });
  it("holds delivery when the order's selection was edited", async () => {
    const { r, store, order, move } = await paid();
    await move("working");
    const o = await order();
    const lines = [{ label: "logo routes", count: 1 }];
    const edit = await store.replace(r.client, "service-order",
      { ...o.record, estimate: { ...o.record.estimate, lines } },
      o.version);
    expect(edit.ok).toBe(true);
    expect(await move("delivered")).toMatchObject({ ok: false,
      code: "paid-record-changed" });
  });
  it("holds delivery when the order's inquiry or price changed",
    async () => {
      const { r, store, order, move } = await paid();
      await move("working");
      const o = await order();
      await store.replace(r.client, "service-order",
        { ...o.record, inquiry: "brief-2" }, o.version);
      expect(await move("delivered")).toMatchObject({
        code: "paid-record-changed" });
    });
  it("holds delivery when there is no sealed record", async () => {
    const { r, store, order } = await paid();
    const o = await order();
    const none = { get: (c: string, k: string, id: string) =>
      k === "paid-request" ? { ok: false, code: "not-found",
        message: "none" } : store.get(c, k as never, id) };
    expect(await marketingDeliveryReadsPaid(none as never, o.record))
      .toMatchObject({ ok: false, code: "no-paid-record" });
    expect(await marketingDeliveryReadsPaid(store, o.record))
      .toMatchObject({ ok: true });
    expect(r.client).toBe(o.record.client);
  });
});
