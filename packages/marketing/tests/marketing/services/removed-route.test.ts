// LEDGER 5di: a stored order of a route we no longer sell is refused in
// the open, before any price is read: no charge, no quote, no crash.
import { describe, expect, it } from "vitest";
import { marketingBilling } from "../../../src/marketing";
import { rig, uid } from "./kit";

const HASH = "a".repeat(64);
const sheet = { workMicros: 10_000_000, roundMicros: 2_000_000,
  sheetDate: "2026-12-11", lines: [{ label: "routes", count: 2 }] };

async function world() {
  const r = await rig();
  const old = { id: uid(10), client: r.client, route: "signage",
    state: "estimated", inquiry: "brief-1", changes: [],
    estimate: { price: "0.00", sheetDate: "2026-12-11",
      rateDate: "2026-12-11", roundsSold: 2, lines: sheet.lines } };
  const answer = async () => ({ ok: true, record: old, version: 1 });
  const get = (s: any) => (c: string, col: string, id: string) =>
    col === "service-order" ? answer() : s.get(c, col, id);
  const store: any = { ...r.ports.store, get: get(r.ports.store),
    transaction: (c: string, f: any) => r.ports.store.transaction(c,
      (tx: any) => f({ ...tx, get: get(tx) })) };
  const billing = marketingBilling({ ...r.ports, store },
    r.host.capabilities.billing, r.settings, { dryOrders: true,
      serviceTerms: () => ({ version: "svc-1", wordingHash: HASH }) });
  return { r, billing };
}
const NO = { ok: false, code: "bad-input",
  message: "signage is not a service of the agency." };

describe("a stored order of a removed route", () => {
  it("is not taken to payment", async () => {
    const { r, billing } = await world();
    expect(await billing.orderService({ session: r.owner,
      client: r.client, id: uid(10), cardRef: await r.card(),
      expectedPrice: "0.00", termsAccepted: true, termsHash: HASH }))
      .toMatchObject(NO);
    expect(r.host.test.payments.effects()).toBe(0);
  });
  it("is not quoted for new work", async () => {
    const { r, billing } = await world();
    expect(await billing.orderQuoteChange({ session: r.operator,
      client: r.client, order: uid(10), id: uid(11), reason: "more",
      priceFils: 100, workMicros: 1_000_000 })).toMatchObject(NO);
  });
});
