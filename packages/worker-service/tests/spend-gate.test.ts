import { describe, expect, it } from "vitest";
import { createService } from "../src/service";
import { memoryRecords } from "../src/records";
import { gulfDay, spendGates } from "../src/spend-gate";
import type { WalkRequest } from "../src/types";
import {
  addClient, fakeJobs, jobsOnly, movingClock, open,
} from "./kit";

describe("the payment gate of the service", () => {
  it("holds an unpaid period for a walk and for a queue unit", async () => {
    const c = movingClock("2026-12-07T06:00:00Z");
    const p = await open({ clock: c.clock });
    await addClient(p, "demo-bakery");
    const g = spendGates(p.ports.store, () => Date.parse(c.at()));
    const w = await g.walk("demo-bakery", "2026-12-01-31d");
    expect(w.ok).toBe(false);
    expect(!w.ok && w.reason).toMatch(/payment/);
    expect((await g.unit({ client: "demo-bakery" })).ok).toBe(false);
    await p.close();
  }, 60_000);

  it("names the Gulf day of an instant", () => {
    expect(gulfDay(Date.UTC(2026, 11, 31, 21))).toBe("2027-01-01");
    expect(gulfDay(Date.UTC(2026, 11, 31, 19))).toBe("2026-12-31");
  });

  it("gives every walk the gate", async () => {
    const c = movingClock("2026-12-07T06:00:00Z");
    const p = await open({ clock: c.clock });
    await addClient(p, "demo-bakery");
    const asked: WalkRequest[] = [];
    const host = { ...jobsOnly(p), walk: async (r: WalkRequest) => {
      asked.push(r);
      return jobsOnly(p).walk(r);
    } };
    const s = createService({ host, jobs: fakeJobs().ports,
      records: memoryRecords() });
    await s.tick();
    expect(asked.length).toBeGreaterThan(0);
    for (const r of asked) expect(typeof r.maySpend).toBe("function");
    await p.close();
  }, 60_000);
});
