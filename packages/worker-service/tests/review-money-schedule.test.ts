// The worker and the runner both run the scheduling order (job-ports.ts):
// two processes take it in turn, never at once.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src/records";
import { scheduleOrderJobs } from "../src/schedule-order";
import { approveCampaign } from "../src/schedule-ports";
import { PLAN, piece, rig } from "./schedule-kit";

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

describe("the client's acts take the order's lock", () => {
  it("approves a campaign once, however many arrive at once", async () => {
    const records = memoryRecords();
    await records.put("schedule-campaign", "demo-bakery/o1/c1", PLAN);
    const act = { client: "demo-bakery", order: "o1", campaign: PLAN.id,
      by: "Sara", signedInAs: "demo-bakery", at: NOW };
    const got = await Promise.all([approveCampaign(records, act),
      approveCampaign(records, act)]);
    expect(got.filter((g) => g.ok)).toHaveLength(1);
  });
});
