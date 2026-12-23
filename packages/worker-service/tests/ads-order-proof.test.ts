// The ads order opens only on a verified payment event (LEDGER 4qx): a
// call without one writes nothing, so nothing can mark the order paid.
import { describe, expect, it } from "vitest";
import { ORDERS } from "../src/ads-core";
import { openAdsOrder } from "../src/ads-order";
import { C, ORDER, rig, START } from "./ads-kit";

const call = (r: ReturnType<typeof rig>, event: unknown) =>
  openAdsOrder(r.e, { client: C, order: ORDER, at: START,
    event } as never);

describe("the ads order opens on proof of payment only", () => {
  it("writes nothing without the verified event", async () => {
    for (const bad of [undefined, null, "", {}, { id: "" }, "evt-1"]) {
      const r = rig();
      await expect(call(r, bad)).rejects.toThrow(/verified payment/);
      expect(await r.records.list(ORDERS)).toEqual([]);
      expect(await r.msgs()).toEqual([]);
    }
  });
  it("opens once on the verified event and keeps its id", async () => {
    const r = rig();
    const rec = await call(r, { id: "evt-1", amountFils: 300000 });
    expect(rec).toMatchObject({ paid: true, paidAt: START, event: "evt-1" });
    expect(await call(r, { id: "evt-2", amountFils: 1 })).toEqual(rec);
  });
});
