// A failed reading is never marked done: tried on the slow clock until it
// is read or its next slot replaces it, then recorded as not read. No
// client notice; one team matter after a whole day of the same kind.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src";
import { runSlot, type JobEnv, type JobState } from "../src/jobs";
import type { JobResult } from "../src/types";

const H = 3_600_000;
const START = Date.parse("2026-12-21T06:00:00Z");

function reading() {
  const records = memoryRecords();
  const runs: number[] = [];
  const yes = async () => ({ ok: true, lease: {} });
  let answer: JobResult = { ok: false, code: "failed", message: "refused" };
  const e = { records, owner: "o", ports: {},
    settings: { retryMinutes: [10, 60, 240], leaseSeconds: 60 },
    host: { ports: { store: { acquireRunLease: yes, renewRunLease: yes,
      releaseRunLease: yes, get: async () => ({ ok: false }),
      list: async () => ({ ok: true, records: [] }) } } },
  } as unknown as JobEnv;
  const tick = async (hours: number, slot: string) => {
    await runSlot(e, { id: "trend-watch", every: "day" } as never, "cafe",
      slot, "trend-watch", new Date(START + hours * H).toISOString(),
      "Asia/Dubai", async () => {
        runs.push(hours);
        return answer;
      });
  };
  const state = () => records.get<JobState>("job-state", "cafe/trend-watch");
  const matters = async () => (await records.list<{ status: string }>(
    "senior-queue", "")).map((m) => [m.key, m.value.status]);
  return { records, runs, tick, state, matters,
    mend: () => { answer = { ok: true }; } };
}

describe("a reading that fails", () => {
  it("is tried every six hours and never marked done", async () => {
    const r = reading();
    for (let h = 0; h <= 23; h += 0.5) await r.tick(h, "d1");
    expect(r.runs).toEqual([0, 0.5, 1.5, 7.5, 13.5, 19.5]);
    expect((await r.state())?.doneSlot).toBeUndefined();
    expect(await r.matters()).toEqual([]);
  });
  it("replaced by the next slot is not read, and a day is one matter",
    async () => {
      const r = reading();
      for (let h = 0; h < 24; h += 6) await r.tick(h, "d1");
      await r.tick(24, "d2");
      expect(r.runs.at(-1)).toBe(24);
      expect((await r.records.list("not-read")).map((x) => x.key))
        .toEqual(["cafe/trend-watch/d1"]);
      expect(await r.matters()).toEqual([["cafe/missed/trend-watch",
        "open"]]);
      r.mend();
      await r.tick(25, "d2");
      expect((await r.state())?.state).toBe("done");
      expect(await r.matters()).toEqual([["cafe/missed/trend-watch",
        "cleared"]]);
    });
});
