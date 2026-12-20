// FIX-SOCIAL-ORDER item 2: the scheduler's close of a social order must
// survive the job's own save of the order's record at the end of a tick
// (a lost update). The close is a once-only record of its own.
import { describe, expect, it } from "vitest";
import { allOrderWatch, type RunnerWiring } from "../src";
import { pgRecords } from "../src/kv";
import { CLIENT, freshDb, host } from "./kit";

const AT = "2026-12-20T08:00:00.000Z";
const social = { orders: async () => ["s1"], facts: async () => ({
  briefConfirmed: true, paid: true, regulated: false, count: 3,
  business: "Demo" }) } as never;

describe("a social order's close is not lost to a later save", () => {
  it("stays closed when the job writes the whole record again",
    async () => {
      const h = await host(await freshDb());
      const records = pgRecords(h.db, h.time.iso);
      const w = allOrderWatch(h, { social } as unknown as RunnerWiring)!;
      const key = `${CLIENT}/s1`;
      // the job read the record, then the scheduler closed the order
      const read = { step: "paid", since: AT, pieces: [], made: true };
      await records.put("social-order", key, read);
      await w.facts(CLIENT);
      await w.close!(CLIENT, "s1", AT);
      // the job's save, at the end of its tick, has no closed flag
      await records.put("social-order", key, read);
      expect(await w.facts(CLIENT)).toEqual([]);
      expect(await records.get("social-order-closed", key))
        .toMatchObject({ client: CLIENT, order: "s1", at: AT });
      await h.close();
    });
  it("closes once: a second close keeps the first one's day", async () => {
    const h = await host(await freshDb());
    const records = pgRecords(h.db, h.time.iso);
    const w = allOrderWatch(h, { social } as unknown as RunnerWiring)!;
    await records.put("social-order", `${CLIENT}/s1`, { step: "paid",
      since: AT, pieces: [] });
    await w.facts(CLIENT);
    await w.close!(CLIENT, "s1", AT);
    await w.close!(CLIENT, "s1", "2027-01-30T08:00:00.000Z");
    expect((await records.get<{ at: string }>("social-order-closed",
      `${CLIENT}/s1`))!.at).toBe(AT);
    await h.close();
  });
});
