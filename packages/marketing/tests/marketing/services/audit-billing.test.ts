// Audit of the money paths of the scope: a plan paid at a later attempt
// is in force.
import { describe, expect, it } from "vitest";
import {
  marketingBilling,
} from "../../../src/marketing";
import { rig, uid } from "./kit";

const PERIOD = "2026-12-01-31d";

describe("a plan whose first charge failed after it was pending", () => {
  it("is in force once the next attempt is paid", async () => {
    const r = await rig();
    let providerFailed = false;
    const payments = { ...r.ports.payments,
      readByKey: async (c: string, k: string) => {
        const x: any = await r.ports.payments.readByKey(c, k);
        return providerFailed && x.ok
          ? { ...x, charge: { ...x.charge, state: "failed" } } : x;
      } };
    const billing = marketingBilling({ ...r.ports, payments },
      r.host.capabilities.billing, r.settings);
    const input = { session: r.owner, client: r.client, id: uid(1),
      period: PERIOD, cardRef: await r.card(),
      documents: [{ artifact: "budget-allocation", version: 1 }],
      standingReleases: [] };
    r.say.charge = { state: "pending" };
    expect(await billing.approvePlan(input))
      .toMatchObject({ ok: false, code: "charge-pending" });
    delete r.say.charge;
    providerFailed = true;
    const again: any = await billing.approvePlan(input);
    expect(again).toMatchObject({ ok: true, charged: true });
    const p: any = await r.ports.store.get(r.client, "plan-approval", uid(1));
    expect(p.record.charge).toBe(again.charge.id);
    expect(await billing.planInForce({ client: r.client, period: PERIOD }))
      .toMatchObject({ ok: true, inForce: true });
  });
});
