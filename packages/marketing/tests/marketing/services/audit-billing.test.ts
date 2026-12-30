// Audit of the money paths of the scope: a top-up paid at a later
// attempt holds that charge.
import { describe, expect, it, vi } from "vitest";
import {
  marketingBilling,
} from "../../../src/marketing";
import { rig } from "./kit";
import { topUpInput } from "./paid-kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

describe("a top-up whose first charge failed after it was pending", () => {
  it("holds the charge of the next attempt once paid", async () => {
    const r = await rig();
    let providerFailed = false;
    const payments = { ...r.ports.payments,
      readByKey: async (c: string, k: string) => {
        const x: any = await r.ports.payments.readByKey(c, k);
        return providerFailed && x.ok
          ? { ...x, charge: { ...x.charge, state: "failed" } } : x;
      } };
    const billing = marketingBilling({ ...r.ports, payments },
      r.host.capabilities.billing, r.settings, { dryOrders: true });
    const input = topUpInput(r, await r.card());
    r.say.charge = { state: "pending" };
    expect(await billing.topUp(input))
      .toMatchObject({ ok: false, code: "charge-pending" });
    delete r.say.charge;
    providerFailed = true;
    const again: any = await billing.topUp(input);
    expect(again).toMatchObject({ ok: true, already: false });
    const t: any = await r.ports.store.get(r.client, "top-up",
      "00000000-0000-4000-8000-000000000006");
    expect(t.record.charge).toBe(again.charge.id);
  });
});
