// The practice payment goes through the sign-up door's own book, so its
// page is on record and the money opens the order, never holds it.
import { describe, expect, it } from "vitest";
import { marketingPeriodFrom, marketingPeriodKey } from "@payroll/contract";
import { marketingMemoryHost } from "@payroll/marketing/marketing";
import { pilotPaidOrder } from "../src/enter-pay";

describe("the practice owner's payment", () => {
  it("opens the order: nothing is held", async () => {
    const at = "2026-12-07T09:00:00.000Z";
    const host = marketingMemoryHost({ start: at });
    const period = marketingPeriodKey(
      marketingPeriodFrom("2026-12-07", 30)!);
    const d = { client: "kestrel-bakery", period,
      people: { owner: { userId: "u-owner", name: "Owner" } } };
    await pilotPaidOrder({ ports: host.ports, host } as never,
      d as never, at);
    const got = await host.ports.store.get(d.client, "signup-order",
      `${d.client}-${period}`);
    if (!got.ok) throw new Error(got.message);
    expect(got.record.held).toBeUndefined();
    expect(got.record.state).toBe("paid");
  });
});
