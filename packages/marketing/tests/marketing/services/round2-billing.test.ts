// A charge claim carries what it is for, so whoever settles the charge
// records it.
import { describe, expect, it, vi } from "vitest";
import { rig } from "./kit";
import { topUpInput } from "./paid-kit";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../../../org/prices.json", () =>
  import("../../../../engine/tests/marketing/frozen-prices.json"));

type Rig = Awaited<ReturnType<typeof rig>>;

const charges = async (r: Rig) => ((await r.host.ports.store.list(
  r.client, "charge")) as any).records.map((x: any) => x.record);

describe("a top-up claim settled later", () => {
  it("is recorded when the same top-up is asked again", async () => {
    const r = await rig();
    r.host.test.payments.script(["timeout"]);
    await r.billing.topUp(topUpInput(r, await r.card()));
    expect(await r.billing.topUp(topUpInput(r, await r.card())))
      .toMatchObject({ ok: true });
    expect((await charges(r))[0].state).toBe("succeeded");
    expect(r.host.test.payments.effects()).toBe(1);
  });
  it("is recorded when the provider's event settles it", async () => {
    const r = await rig();
    r.host.test.payments.script(["timeout"]);
    await r.billing.topUp(topUpInput(r, await r.card()));
    r.say.charge = { state: "pending" };
    await r.billing.topUp(topUpInput(r, await r.card()));
    delete r.say.charge;
    const [c] = await charges(r);
    const payload = JSON.stringify({ id: "ev1", kind: "charge.succeeded",
      providerRef: c.providerRef, at: "2026-12-06T09:00:00Z" });
    await r.billing.event({ payload,
      signature: r.host.test.payments.signEvent(payload) });
    expect((await charges(r))[0].state).toBe("succeeded");
  });
});
