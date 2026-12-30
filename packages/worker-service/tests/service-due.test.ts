// Posts that are due keep their own time: a tick held up by one client's
// long step does not hold them up, and stopping ends their timer.
import { describe, expect, it } from "vitest";
import { createService } from "../src";
import type { ServiceRecords } from "../src/records";
import type { ServiceHost } from "../src/types";

const records = { put: async () => undefined, get: async () => null,
  list: async () => [] } as unknown as ServiceRecords;
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** A service whose tick hangs on its clients until it is let go. */
function held(runDue: () => Promise<{ ok: true; ran: number }>) {
  let free!: () => void;
  const shut = new Promise<void>((r) => { free = r; });
  const host = { ports: {
    clock: { now: async () => ({ ok: true,
      instant: "2026-12-07T09:00:00.000Z" }),
    localDate: async () => ({ ok: true, date: "2026-12-07" }) },
    store: { operatorViewClientIds: async () => {
      await shut;
      return { ok: true, clients: [] };
    } } }, runDue } as unknown as ServiceHost;
  const svc = createService({ host, records, jobs: {} as never,
    maySpend: (() => true) as never, settings: { idleSeconds: 1 } });
  return { svc, free };
}

describe("due actions beside a long tick", () => {
  it("are asked again and again, and no more once stopped", async () => {
    let asked = 0;
    const { svc, free } = held(async () => {
      asked += 1;
      return { ok: true, ran: 0 };
    });
    const stop = new AbortController();
    const done = svc.run(stop.signal);
    await pause(2500);
    expect(asked).toBeGreaterThan(2);
    stop.abort();
    free();
    await done;
    const after = asked;
    await pause(1300);
    expect(asked).toBe(after);
  });

  it("go on after one that throws", async () => {
    let asked = 0;
    const { svc, free } = held(async () => {
      asked += 1;
      throw new Error("the queue is away");
    });
    const stop = new AbortController();
    const done = svc.run(stop.signal);
    await pause(2500);
    expect(asked).toBeGreaterThan(2);
    stop.abort();
    free();
    await done;
  });
});
