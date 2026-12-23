// A payment taken but not saved: the sweep finds it and records it, and
// nothing is taken a second time.
import { describe, expect, it } from "vitest";
import {
  marketingBilling, marketingRefuse,
} from "../../../src/marketing";
import { rig, uid } from "./kit";

describe("a UGC payment taken but not saved", () => {
  it("is recorded by the sweep and never taken twice", async () => {
    const r = await rig();
    let down = false;
    const store = { ...r.ports.store,
      replace: async (c: string, col: any, rec: unknown, v: number) => down
        && col === "ugc-request"
        ? marketingRefuse("invalid-record", "the store is down")
        : r.ports.store.replace(c, col, rec as never, v) };
    const billing = marketingBilling({ ...r.ports, store },
      r.host.capabilities.billing, r.settings);
    await billing.ugcPost({ session: r.owner, client: r.client, id: uid(1),
      cardRef: await r.card(), criteria: "A café reel shot in Dubai",
      amount: "300.00", deadlineDays: 3 });
    const accept = () => billing.ugcAccept({ session: r.operator,
      client: r.client, request: uid(1), creator: "lina" });
    down = true;
    expect(await accept()).toMatchObject({ ok: false });
    down = false;
    const taken = r.host.test.payments.effects();
    expect(await billing.ugcSweep({ client: r.client, request: uid(1) }))
      .toMatchObject({ ok: true, did: "recorded",
        request: { hold: { state: "captured" } } });
    expect(await accept()).toMatchObject({ ok: true,
      request: { state: "accepted", creator: "lina" } });
    expect(r.host.test.payments.effects()).toBe(taken);
  });
});
