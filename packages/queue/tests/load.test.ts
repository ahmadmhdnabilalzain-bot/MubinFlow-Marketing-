import { describe, expect, it } from "vitest";
import { report, simulateDay } from "../src/sim";
import { freshQueue } from "./kit";

describe("a scaled-down day", () => {
  it("serves people first, passes no limit, runs nothing twice",
    async () => {
      const db = await freshQueue();
      const run = await simulateDay({ db, seed: 7, existing: 12, fresh: 3,
        workers: 2, slots: 6, tier: "build" });
      const r = report(run, 2, 6);
      expect(r.limitPassed).toBe(false);
      expect(r.ranTwice).toBe(0);
      expect(r.states.running ?? 0).toBe(0);
      expect(r.states.queued ?? 0).toBe(0);
      expect(r.personWaitS.max).toBeLessThanOrEqual(
        Math.max(r.normalWaitS.max, 1) + 1e-9 + 600);
    }, 120_000);

  it("runs a unit once more when a worker dies, and refuses its late "
    + "report", async () => {
    const db = await freshQueue();
    const run = await simulateDay({ db, seed: 3, existing: 10, fresh: 2,
      workers: 2, slots: 4, tier: "build", killAt: 13 * 3_600_000 });
    expect(run.tally.lost).toBeGreaterThan(0);
    const per = new Map<string, number>();
    for (const s of run.starts) per.set(s.id, (per.get(s.id) ?? 0) + 1);
    expect(Math.max(...per.values())).toBe(2);
    expect(run.states.running ?? 0).toBe(0);
  }, 120_000);
});
