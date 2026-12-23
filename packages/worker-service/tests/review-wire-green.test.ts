import { describe, expect, it } from "vitest";
import { ORDERS } from "../src/ads-core";
import { openAdsOrder } from "../src/ads-order";
import { C, ORDER, rig, START } from "./ads-kit";

// W-REVIEW wire-green: a blank event id is no proof of payment.
describe("the ads order's proof of payment", () => {
  it("is refused when the event id is blank spaces", async () => {
    const r = rig();
    await expect(openAdsOrder(r.e, { client: C, order: ORDER, at: START,
      event: { id: "   " } })).rejects.toThrow(/verified payment/);
    expect(await r.records.list(ORDERS)).toEqual([]);
  });
});
