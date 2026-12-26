// A later day's good run leaves yesterday's matter open, and a turn
// that hangs stops beating.
import { describe, expect, it } from "vitest";
import { createService, memoryRecords } from "../src";
import { runSlot, type JobEnv } from "../src/jobs";

describe("a job's matter", () => {
  it("is cleared by the same slot only", async () => {
    const records = memoryRecords();
    const yes = async () => ({ ok: true, lease: {} });
    const e = { records, owner: "o", ports: {},
      settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
      host: { ports: { clock: { now: () => "2026-12-23T08:00:00.000Z" },
        store: { acquireRunLease: yes, renewRunLease: yes,
          releaseRunLease: yes,
          list: async () => ({ ok: true, records: [] }) } },
      } } as unknown as JobEnv;
    await records.put("job-state", "cafe/day", { job: "day",
      client: "cafe", slot: "d1", failures: 3, state: "gave-up",
      doneSlot: "d1", lastRunAt: "2026-12-22T08:00:00.000Z" });
    await records.put("senior-queue", "cafe/triage/day/d1",
      { client: "cafe", kind: "triage", status: "open", at: "a" });
    await runSlot(e, { id: "day", every: "day" } as never, "cafe", "d2",
      "day", "2026-12-23T08:00:00.000Z", "Asia/Dubai",
      async () => ({ ok: true }));
    expect(await records.get("senior-queue", "cafe/triage/day/d1"))
      .toMatchObject({ status: "open" });
  });
});

describe("a turn that hangs", () => {
  it("stops beating after the longest a job may take", async () => {
    const records = memoryRecords();
    const stop = new AbortController();
    const s = createService({ host: { ports: { store: {} } } as never,
      records, jobs: {} as never,
      single: () => new Promise(() => {}),
      settings: { heartbeatSeconds: 1, maxTickSeconds: 1 } });
    void s.run(stop.signal);
    const at = async () => (await records.list<{ at: string }>(
      "heartbeat"))[0]?.value.at;
    await new Promise((r) => setTimeout(r, 1600));
    const then = await at();
    expect(then).toBeDefined();
    await new Promise((r) => setTimeout(r, 800));
    expect(await at()).toBe(then);
    stop.abort();
  });
});

// W-APP-SUBMIT: nothing in the app makes the read-back page of a paid
// website order, so its hold must reach a person
describe("a paid order held for its read-back", () => {
  it("files one team matter, and clears it when the hold lifts",
    async () => {
      const records = memoryRecords();
      const yes = async () => ({ ok: true, lease: {} });
      const e = { records, owner: "o", ports: {},
        settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
        host: { ports: { store: { acquireRunLease: yes,
          renewRunLease: yes, releaseRunLease: yes,
          list: async () => ({ ok: true, records: [] }) } } },
      } as unknown as JobEnv;
      const turn = (min: number, r: { ok: true } | { ok: false;
        code: "not-connected"; message: string }) => runSlot(e,
        { id: "website-order", every: "order" } as never, "cafe",
        "j1:concept-cards", "website-order:j1",
        `2026-12-23T08:${String(min).padStart(2, "0")}:00.000Z`,
        "Asia/Dubai", async () => r);
      const held = { ok: false as const, code: "not-connected" as const,
        message: "held-by-read-back: no read-back of the signed brief "
          + "is made; concept-cards waits for it" };
      await turn(0, held);
      await turn(30, held);
      const queue = async () => (await records.list("senior-queue"))
        .map((x) => x.value);
      expect(await queue()).toMatchObject([{ client: "cafe",
        kind: "read-back-waiting", status: "open",
        at: "2026-12-23T08:00:00.000Z" }]);
      await turn(59, { ok: true });
      expect(await queue()).toMatchObject([{ status: "cleared" }]);
    });
});
