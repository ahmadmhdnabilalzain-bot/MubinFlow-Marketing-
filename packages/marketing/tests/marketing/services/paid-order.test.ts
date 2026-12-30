// The paid order is the one source of what a client has paid for: by
// client, service and period. Nothing held or replaced counts, and an
// unreadable store is never read as "nothing".
import { describe, expect, it } from "vitest";
import { marketingPaidOrder, marketingPaidOrders }
  from "../../../src/marketing/services/paid-order";

const P = "2026-12-01-31d";
const order = (id: string, over: object = {}) => ({ id, client: "c",
  tier: "standard", service: "organic-social", state: "paid",
  period: { start: "2026-12-01", days: 31 }, paidAt: id, ...over });
const store = (rows: object[], ok = true) => ({ list: async (
  _c: string, _k: string, keep: (x: any) => boolean) => ok
  ? { ok, records: rows.filter(keep).map((record) => ({ record })) }
  : { ok, message: "down" } }) as never;

describe("the paid order", () => {
  it("is the last paid one of the service and period", async () => {
    const s = store([order("o1"), order("o2"),
      order("o3", { service: "website" }),
      order("o4", { state: "awaiting-payment" }),
      order("o5", { replacedBy: "o2" }), order("o6", { tier: "study" }),
      order("o7", { period: { start: "2027-01-01", days: 31 } })]);
    const got = await marketingPaidOrder(s, "c",
      { period: P, service: "organic-social" });
    expect(got?.id).toBe("o2");
    expect((await marketingPaidOrders(s, "c", { period: P }))
      ?.map((o) => o.id)).toEqual(["o1", "o2", "o3"]);
  });
  it("is null, not empty, when the store cannot be read", async () => {
    expect(await marketingPaidOrders(store([], false), "c")).toBeNull();
    expect(await marketingPaidOrder(store([], false), "c")).toBeNull();
  });
  it("is undefined when none is paid", async () => {
    expect(await marketingPaidOrder(store([]), "c")).toBeUndefined();
  });
});
