// LEDGER 5ca, on the real table (every price 0): a dry run's service
// order runs through at 0 with no provider asked; a live one stops.
import { describe, expect, it } from "vitest";
import { marketingBilling } from "../../../src/marketing";
import { rig, uid } from "./kit";

const HASH = "a".repeat(64);
const scope = { markName: "Demo", languages: ["en", "ar"],
  usageList: ["card", "sign"], colours: ["#112233"] };
const sheet = { workMicros: 10_000_000, roundMicros: 2_000_000,
  sheetDate: "2026-12-11", lines: [{ label: "routes", count: 2 }] };

async function world(dryOrders: boolean) {
  const r = await rig();
  const billing = marketingBilling(r.ports, r.host.capabilities.billing,
    r.settings, { dryOrders,
      serviceTerms: () => ({ version: "svc-1", wordingHash: HASH }) });
  const est = () => billing.orderEstimate({ session: r.owner,
    client: r.client, id: uid(10), route: "logo", inquiry: "brief-1",
    scope, sheet });
  const pay = async () => billing.orderService({ session: r.owner,
    client: r.client, id: uid(10), cardRef: await r.card(),
    expectedPrice: "0.00", termsAccepted: true, termsHash: HASH });
  const move = (to: string) => billing.orderMove({ session: r.operator,
    client: r.client, order: uid(10), to });
  return { r, est, pay, move };
}

describe("a service order while no price is set", () => {
  it("runs a dry one through at 0, no provider asked", async () => {
    const w = await world(true);
    expect(await w.est()).toMatchObject({ ok: true,
      order: { practice: true, estimate: { price: "0.00" } } });
    expect(await w.pay()).toMatchObject({ ok: true, already: false });
    expect(await w.pay()).toMatchObject({ ok: true, already: true });
    const got = await w.r.ports.store.get(w.r.client, "service-order",
      uid(10));
    expect(got).toMatchObject({ ok: true, record: { state: "paid" } });
    for (const to of ["working", "delivered", "closed"]) {
      expect(await w.move(to)).toMatchObject({ ok: true });
    }
    expect(w.r.host.test.payments.effects()).toBe(0);
  });
  it("stops a live one before an estimate or a payment", async () => {
    const w = await world(false);
    expect(await w.est()).toMatchObject({ ok: false, code: "no-price" });
    expect(await w.pay()).toMatchObject({ ok: false });
    expect(w.r.host.test.payments.effects()).toBe(0);
  });
});
