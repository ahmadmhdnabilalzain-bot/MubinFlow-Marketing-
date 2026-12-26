// A logo order's write that failed part way is finished on the retry
// (LEDGER 4qx): no event the order stands on is lost.
import { describe, expect, it } from "vitest";
import { logoEvents, markLogoPaid, openLogoOrder } from
  "../src/logo-store";
import { memoryRecords, type ServiceRecords } from "../src/records";

const AT = "2026-12-20T06:00:00.000Z";
const ORDER = { client: "cafe", order: "L1", at: AT, regulated: false,
  confirmedAt: AT };
const PAYMENT = { paid: true as const, event: { id: "evt-1",
  amount: 100, currency: "AED", at: AT } };

/** Records whose nth write of an event list fails. */
function failing(nth: number): ServiceRecords {
  const real = memoryRecords();
  let n = 0;
  return { ...real, put: async (c, k, v) => {
    if (c === "logo-events" && ++n === nth) throw new Error("disk");
    await real.put(c, k, v);
  } };
}
const kinds = async (r: ServiceRecords) =>
  (await logoEvents(r).list("cafe", "L1")).map((e) => e.kind);

describe("a logo order's writes", () => {
  it("adds the opening events the first try lost", async () => {
    const r = failing(2);
    await expect(openLogoOrder(r, ORDER)).rejects.toThrow("disk");
    await openLogoOrder(r, ORDER);
    await openLogoOrder(r, ORDER);
    expect(await kinds(r)).toEqual(["intake", "brief-confirmed"]);
  });
  it("adds the paid event when only the file took it", async () => {
    const r = failing(3);
    await openLogoOrder(r, ORDER);
    const pay = () => markLogoPaid(r, "cafe", "L1", PAYMENT as never);
    await expect(pay()).rejects.toThrow("disk");
    await pay();
    await pay();
    expect(await kinds(r)).toEqual(
      ["intake", "brief-confirmed", "brief-approved",
        "paid"]);
  });
});
