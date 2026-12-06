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
