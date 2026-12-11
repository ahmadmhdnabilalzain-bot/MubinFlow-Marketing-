import { describe, expect, it } from "vitest";
import {
  marketingOrchestrator, marketingRefuse,
} from "../../../src/marketing";
import {
  marketingParallelOf,
} from "../../../src/marketing/services/orchestrator-batch";
import { CLIENT, PERIOD, askAsClient, m2aRig } from "./m2a-kit";

describe("the bound of steps side by side", () => {
  it("is four unset, one at least, and whole", () => {
    expect(marketingParallelOf(undefined)).toBe(4);
    expect(marketingParallelOf(0)).toBe(1);
    expect(marketingParallelOf(-3)).toBe(1);
    expect(marketingParallelOf(Number.NaN)).toBe(1);
    expect(marketingParallelOf(2.9)).toBe(2);
    expect(marketingParallelOf(1)).toBe(1);
  });
});

describe("a walk that loses its lease", () => {
  it("tries once more, then leaves the rest for the next walk",
    async () => {
      const r = await m2aRig();
      await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
      let asked = 0;
      const store = { ...r.ports.store, renewRunLease: async () => {
        asked += 1;
        return marketingRefuse("lease-lost", "gone");
      } } as typeof r.ports.store;
      const o = marketingOrchestrator({ ...r.ports, store },
        { run: r.host.capabilities.run, tools: r.tools, meter: r.meter },
        { owner: "x" });
      const w = await o.runClient({ client: CLIENT, period: PERIOD });
      expect(w.ok && w.walk.ran.length).toBe(0);
      expect(asked).toBe(2);
    });
  it("gives each run its batch and its times when it ran", async () => {
    const r = await m2aRig();
    await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
    const w = await r.make({ parallel: 4 })
      .runClient({ client: CLIENT, period: PERIOD });
    expect(w.ok).toBe(true);
    const ran = w.ok ? w.walk.ran : [];
    expect(ran.length).toBeGreaterThan(0);
    for (const x of ran) {
      expect(x.batch).toBeGreaterThan(0);
      expect(typeof x.startedAt).toBe("string");
      expect(Date.parse(x.endedAt ?? "")).toBeGreaterThanOrEqual(
        Date.parse(x.startedAt ?? ""));
    }
  });
});

describe("a run placed and not waited for", () => {
  it("is left running by the walk and kept by a later take-up",
    async () => {
      const r = await m2aRig();
      await askAsClient(r, "00000000-0000-4000-8000-0000000000a1");
      const real = r.ports.runner;
      const ended = new Map<string, unknown>();
      let placed = 0;
      const runner = { run: async (c: string, i: Parameters<
        typeof real.run>[1]) => {
        placed += 1;
        ended.set(i.task.id, await real.run(c, i));
        return marketingRefuse("pending", "in the queue");
      }, collect: async (_c: string, t: { id: string }) =>
        ended.get(t.id) as never } as typeof real;
      const o = marketingOrchestrator({ ...r.ports, runner },
        { run: r.host.capabilities.run, tools: r.tools, meter: r.meter },
        { owner: "x", parallel: 2 });
      const w = await o.runClient({ client: CLIENT, period: PERIOD });
      expect(w.ok && w.walk.ran.length).toBe(0);
      expect(placed).toBeGreaterThan(0);
      const t = await r.ports.store.list(CLIENT, "task");
      expect(t.ok && t.records.every((x) => x.record.state
        === "running")).toBe(true);
      const runs = await r.ports.store.list(CLIENT, "agent-run");
      expect(runs.ok && runs.records.length).toBe(0);
      const up = await o.takeUp({ client: CLIENT, period: PERIOD });
      expect(up.ok && up.taken).toBe(placed);
      const after = await r.ports.store.list(CLIENT, "agent-run");
      expect(after.ok && after.records.length).toBe(placed);
      const done = await r.ports.store.list(CLIENT, "task");
      expect(done.ok && done.records.every((x) => x.record.state
        === "done")).toBe(true);
    });
});
