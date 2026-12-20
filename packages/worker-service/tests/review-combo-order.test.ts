// Review of combo-order (LEDGER 4rl, 4rq): a combined order is made of
// two different orders; each belongs to one client.
import { describe, expect, it } from "vitest";
import { openCombo } from "../src/combo-order";
import { memoryRecords } from "../src/records";

const AT = "2026-12-20T09:00:00.000Z";

describe("review: what a combined order may hold", () => {
  it("refuses one order standing for both services", async () => {
    const r = memoryRecords();
    const o = await openCombo(r, { client: "c", id: "k1",
      orders: { logo: "o-1", website: "o-1" }, at: AT });
    expect(o.ok).toBe(false);
  });
  it("refuses a blank order id", async () => {
    const r = memoryRecords();
    const o = await openCombo(r, { client: "c", id: "k1",
      orders: { logo: "  " }, at: AT });
    expect(o.ok).toBe(false);
  });
  it("refuses an id that would reach another client's records",
    async () => {
      const r = memoryRecords();
      const a = await openCombo(r, { client: "c/x", id: "k1",
        orders: { logo: "o-1" }, at: AT });
      expect(a.ok).toBe(false);
    });
});
