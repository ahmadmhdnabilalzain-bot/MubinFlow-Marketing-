// A provider's "paid" for a charge that has no order we serve is refused
// aloud and put before our team, never dropped (lead, 2026-12-25).
import { describe, expect, it } from "vitest";
import { rig, uid } from "./kit";

async function oldServiceCharge() {
  const r = await rig();
  r.say.charge = { state: "pending" };
  await r.billing.approvePlan({ session: r.owner, client: r.client,
    id: uid(1), period: "2026-12-01-31d", cardRef: await r.card(),
    standingReleases: [],
    documents: [{ artifact: "budget-allocation", version: 1 }] });
  const all: any = await r.host.ports.store.list(r.client, "charge");
  const { record, version } = all.records[0];
  const w = await r.host.ports.store.replace(r.client, "charge", { ...record,
    for: { kind: "service", order: uid(9),
      serviceAmount: record.amount } }, version);
  if (!w.ok) throw new Error(w.message);
  return { r, charge: record };
}

describe("a provider event for a charge with no order", () => {
  it("is refused, told to our team, and the charge stays", async () => {
    const { r, charge } = await oldServiceCharge();
    r.say.read = { state: "succeeded" };
    const payload = JSON.stringify({ id: "ev1", kind: "charge.succeeded",
      providerRef: charge.providerRef, at: "2026-12-06T09:00:00Z" });
    const send = () => r.billing.event({ payload,
      signature: r.host.test.payments.signEvent(payload) });
    expect(await send()).toMatchObject({ ok: false,
      code: "unknown-charge" });
    const told: any = await r.host.ports.notify.list(r.client,
      { kind: "operator" });
    expect(JSON.stringify(told.items)).toContain("charge-without-order");
    const kept: any = await r.host.ports.store.get(r.client, "charge",
      charge.id);
    expect(kept.record.state).toBe("pending");
    // not marked processed: the provider's retry is refused again
    expect(await send()).toMatchObject({ ok: false });
  });
});
