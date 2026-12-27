// A paid order is begun when its own machine's run record names it: no
// row in the first hour, a row when nothing has run, and the row ends
// once the machine has the order. A second website, whose file stands
// for the first order only, is not begun by that file.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src/records";
import { tellUnstarted } from "../src/order-begun";
import { CLIENT, orderWorld } from "./order-begun-kit";

const SOON = "2026-12-06T09:00:00.000Z";
const LATER = "2026-12-06T11:00:00.000Z";

describe("a paid order and its own machine", () => {
  it.each([
    ["organic-social", "social-order"],
    ["search-optimisation", "search-order"],
    ["logo-identity", "logo-order"],
    ["website", "website-order"],
  ])("%s: an hour, then a row until %s has it", async (service, runs) => {
    const w = await orderWorld(service);
    const records = memoryRecords();
    await tellUnstarted(w.store, records, CLIENT, SOON);
    expect(await w.rows()).toEqual([]);
    await tellUnstarted(w.store, records, CLIENT, LATER);
    expect(await w.rows()).toHaveLength(1);
    await records.put(runs, `${CLIENT}/order-2`, { order: "order-2" });
    await tellUnstarted(w.store, records, CLIENT, LATER);
    expect((await w.rows())[0]!.closedAt).toBe(LATER);
  });
  it("another order's website file begins nothing", async () => {
    const w = await orderWorld("website");
    const records = memoryRecords();
    await records.put("website-order", `${CLIENT}/order-1`, {});
    await tellUnstarted(w.store, records, CLIENT, LATER);
    expect(await w.rows()).toHaveLength(1);
  });
});
