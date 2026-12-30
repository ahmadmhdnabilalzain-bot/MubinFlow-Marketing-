// An ad that waits for its film's report was never put to the client:
// the order waits on us, so silence must not count against them (4rg).
import { describe, expect, it } from "vitest";
import { adsOrderWatch, COLL, fresh, ORDERS } from "../src/ads-core";
import { memoryRecords } from "../src/records";

const AT = "2026-12-01T09:00:00.000Z";
const LATER = "2026-12-05T09:00:00.000Z";
const ad = (shownAt: string, waiting?: string) => ({ status: "shown",
  shownAt, rounds: 0, creative: waiting ? { waiting } : {} });

async function facts(creatives: object) {
  const records = memoryRecords();
  await records.put(ORDERS, "c1/o1", { paidAt: AT });
  await records.put(COLL, "c1/o1", { ...fresh(AT), step: "creatives",
    link: {}, creatives });
  return (await adsOrderWatch(records, async () => ["o1"]).facts("c1"))[0]!;
}

describe("an ads order whose ad waits for its film", () => {
  it("does not wait on the client when no ad was shown", async () => {
    const f = await facts({ a: ad(AT, "no report yet") });
    expect(f.waiting).toBe(false);
  });
  it("counts from the ad shown, never from the waiting one", async () => {
    const f = await facts({ a: ad(AT), b: ad(LATER, "no report yet") });
    expect(f.waiting).toBe(true);
    expect(f.waitingSince).toBe(AT);
  });
});
