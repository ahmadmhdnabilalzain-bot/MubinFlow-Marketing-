// The worker and the runner both run the scheduling order (job-ports.ts):
// two processes take it in turn, never at once.
import { describe, expect, it } from "vitest";
import { scheduleOrderJobs } from "../src/schedule-order";
import { piece, rig } from "./schedule-kit";

const NOW = "2026-12-21T06:00:00Z";

describe("one order, two processes", () => {
  it("is taken forward by one at a time", async () => {
    const r = rig({ pieces: [piece({})] });
    let inside = 0;
    let most = 0;
    const config = r.ports.config.bind(r.ports);
    const slow = { ...r.ports, content: async (c: string, o: string) => {
      most = Math.max(most, ++inside);
      await new Promise((f) => setTimeout(f, 30));
      inside--;
      return r.ports.content(c, o);
    }, config };
    // another process: the same store, none of this process's queue
    const other = { ...r.e, records: { ...r.records } };
    await Promise.all([scheduleOrderJobs(r.e, slow, "demo-bakery", NOW),
      scheduleOrderJobs(other, slow, "demo-bakery", NOW)]);
    expect(most).toBe(1);
  });
});
