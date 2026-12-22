import { describe, expect, it } from "vitest";
import { createService } from "../src";
import type { ServiceHost } from "../src/types";
import type { ServiceRecords } from "../src/records";

// LEDGER 4qp: nobody restarts the service by hand, so a tick that fails
// must not end it.
const records = { put: async () => undefined, get: async () => null,
  list: async () => [] } as unknown as ServiceRecords;

describe("the service loop", () => {
  it("logs a tick that throws and runs the next one", async () => {
    let asked = 0;
    const stop = new AbortController();
    const host = { ports: { store: {}, clock: { localDate: async () =>
      ({ ok: false }), now: async () => {
      asked += 1;
      if (asked === 1) throw new Error("the database went away");
      stop.abort();
      return { ok: false };
    } } } } as unknown as ServiceHost;
    const said: string[] = [];
    await createService({ host, records, jobs: {} as never,
      maySpend: (() => true) as never, log: (l) => said.push(l),
      settings: { idleSeconds: 0 } }).run(stop.signal);
    expect(asked).toBe(2);
    expect(said).toEqual(["tick: the database went away"]);
  });
});
