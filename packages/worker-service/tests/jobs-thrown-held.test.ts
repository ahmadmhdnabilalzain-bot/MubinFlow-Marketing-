// A held door that throws is a held run, as one that answers it is: no
// failure is counted and no job is given up for it.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src";
import { runSlot, type JobEnv } from "../src/jobs";

const env = () => {
  const records = memoryRecords();
  const yes = async () => ({ ok: true, lease: {} });
  return { records, e: { records, owner: "o", ports: {},
    settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
    host: { ports: { clock: { now: () => "2026-12-23T08:00:00.000Z" },
      store: { acquireRunLease: yes, renewRunLease: yes,
        releaseRunLease: yes,
        list: async () => ({ ok: true, records: [] }) } } },
  } as unknown as JobEnv };
};

describe("a job whose work throws a held door", () => {
  it.each([{ matter: "answer make", why: "waits", order: "o1" }, true])(
    "is held, never failed (held: %j)", async (held) => {
      const { records, e } = env();
      for (let h = 8; h < 14; h++) {
        const at = `2026-12-23T${String(h).padStart(2, "0")}:00:00.000Z`;
        await runSlot(e, { id: "day", every: "day" } as never, "cafe",
          "d1", "day", at, "Asia/Dubai", async () => {
            throw Object.assign(new Error("the ask waits"), { held });
          });
      }
      expect(await records.get("job-state", "cafe/day")).toMatchObject(
        { state: "held", failures: 0, lastError: "the ask waits" });
      expect(await records.list("senior-queue")).toEqual([]);
    });
});
