// Every ads step that waits on the client, and so can close the order by
// silence (LEDGER 4rg), names what was asked in the closing line.
import { describe, expect, it } from "vitest";
import {
  ADS_STEPS, adsOrderWatch, COLL, fresh, ORDERS,
} from "../src/ads-core";
import { memoryRecords } from "../src/records";

const AT = "2026-12-01T09:00:00.000Z";

/** A state on `step` with everything a client could be asked for. */
const asked = (step: (typeof ADS_STEPS)[number]) => ({ ...fresh(AT), step,
  asked: ["meta"], linkAsked: AT, link: {}, moneyAsked: AT,
  creatives: { "cr-1": { status: "shown", shownAt: AT, rounds: 0 } } });

describe("every ads ask that can close an order has its phrase", () => {
  it("at the link, the ads shown and the money", async () => {
    const waited: string[] = [];
    for (const step of ADS_STEPS) {
      const records = memoryRecords();
      await records.put(ORDERS, "c1/o1", { paidAt: AT });
      await records.put(COLL, "c1/o1", asked(step));
      const [f] = await adsOrderWatch(records, async () => ["o1"])
        .facts("c1");
      if (!f!.waiting) continue;
      waited.push(step);
      // it reads after "We asked you to"
      expect(f!.owes?.en, step).toMatch(/^[a-z][^.!?]+$/);
    }
    expect(waited).toEqual(["link", "creatives", "money"]);
  });
});
