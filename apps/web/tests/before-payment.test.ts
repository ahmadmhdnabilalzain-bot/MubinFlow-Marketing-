// LEDGER 5dw: no work is made before payment, so none is listed.
import { describe, expect, it } from "vitest";
import { beforePayment, type TimelineStep }
  from "../src/lib/order-timeline";

const of = (...steps: TimelineStep[]) => steps.map((step) => ({ step }));

describe("the list of an order that waits for payment", () => {
  it("holds no made piece", () => {
    expect(beforePayment(of("order-placed", "brief-signed",
      "concepts-shown", "pictures-made", "build-finished", "delivered")))
      .toEqual(of("order-placed", "brief-signed"));
  });
  it("keeps everything once a payment is recorded", () => {
    const paid = of("order-placed", "paid", "pictures-made");
    expect(beforePayment(paid)).toEqual(paid);
  });
});
