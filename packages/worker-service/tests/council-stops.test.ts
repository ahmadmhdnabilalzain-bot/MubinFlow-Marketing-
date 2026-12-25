// The lead's ruling on a council that cannot finish: a technical stop is
// not a verdict (it comes back, the Operations Manager alarmed), and a
// seat that will not confirm holds the order, the Account Manager told
// once.
import { describe, expect, it } from "vitest";
import { memoryRecords } from "../src";
import { runSlot, type JobEnv } from "../src/jobs";

function world() {
  const records = memoryRecords();
  const yes = async () => ({ ok: true, lease: {} });
  const e = { records, owner: "o", ports: {},
    settings: { retryMinutes: [1, 1, 1], leaseSeconds: 60 },
    host: { ports: { store: { acquireRunLease: yes, renewRunLease: yes,
      releaseRunLease: yes } } } } as unknown as JobEnv;
  let now = Date.parse("2026-12-23T08:00:00.000Z");
  let ran = 0;
  const turn = async (minutes: number, code: "technical" | "held") => {
    now += minutes * 60_000;
    await runSlot(e, { id: "website-order", every: "order" } as never,
      "cafe", "j1:council-record", "website-order:j1",
      new Date(now).toISOString(), "Asia/Dubai", async () => {
        ran += 1;
        return { ok: false as const, code, message: "stand-in stop" };
      });
    return ran;
  };
  const queue = async () => (await records.list<{ seat: string }>(
    "senior-queue")).map((r) => r.value);
  return { records, turn, queue };
}

describe("a council below its quorum", () => {
  it("comes back at 10 minutes, 1 hour, then every 6, never gives up",
    async () => {
      const w = world();
      const seen: number[] = [];
      for (const m of [0, 9, 1, 59, 1, 359, 1, 360, 360]) {
        seen.push(await w.turn(m, "technical"));
      }
      expect(seen).toEqual([1, 1, 2, 2, 3, 3, 4, 5, 6]);
      const q = await w.queue();
      expect(q).toHaveLength(1);
      expect(q[0]!.seat).toBe("operations-manager");
    });
});

describe("a seat that will not confirm", () => {
  it("holds the order and tells the Account Manager once", async () => {
    const w = world();
    expect(await w.turn(0, "held")).toBe(1);
    expect(await w.turn(60, "held")).toBe(1);
    expect(await w.turn(10_000, "held")).toBe(1);
    const q = await w.queue();
    expect(q).toHaveLength(1);
    expect(q[0]).toMatchObject({ seat: "account-manager", order: "j1" });
  });
});
