import { describe, expect, it } from "vitest";
import { logoEventsOver, recordLogoPayment } from "../src/logo-events";
import { logoState } from "../src/logo-order";
import { memoryRecords } from "../src/records";

describe("a verified payment on a logo order (LEDGER 4qx)", () => {
  it("puts the brief and `paid` on the order, once per event", async () => {
    const r = memoryRecords(), ev = logoEventsOver(r);
    expect(await recordLogoPayment(r, "cafe", "L1", "evt-1")).toBe(true);
    expect(await recordLogoPayment(r, "cafe", "L1", "evt-1")).toBe(false);
    const kinds = (await ev.list("cafe", "L1")).map((e) => e.kind);
    expect(kinds).toEqual(["intake", "brief-confirmed",
      "brief-approved", "paid"]);
    expect(await ev.orders("cafe")).toEqual(["L1"]);
    expect(logoState(await ev.list("cafe", "L1"), "2026-12-20T06:00:00Z")
      .step).toBe("brief");
  });
  it("marks nothing paid before a payment is recorded", async () => {
    const ev = logoEventsOver(memoryRecords());
    await ev.add("cafe", "L2", { kind: "intake" });
    expect(logoState(await ev.list("cafe", "L2"), "2026-12-20T06:00:00Z")
      .step).toBe("brief-confirm");
  });
});
