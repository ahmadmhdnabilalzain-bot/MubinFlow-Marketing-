// A step on a document of another period is held to that period's runs
// too: no period runs past its ceiling.
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import { marketingPrepareStep }
  from "../../../src/marketing/services/orchestrator-run";
import { CLIENT, PERIOD, m2aRig } from "./m2a-kit";

const OTHER = "2027-01-01-31d";

describe("the run ceiling of another period", () => {
  it("holds for a step taken from this period's walk", async () => {
    const r = await m2aRig();
    const view = { client: CLIENT, period: PERIOD, have: [], docs: [] };
    const step = { kind: "submit", artifact: "copy-deliverable",
      version: 1, period: OTHER, by: "copywriter", key: "k1" };
    const go = (limit: number) => marketingPrepareStep(r.ports, {} as never,
      view as never, step as never, { ran: [], stopped: [], waiting: [],
        skipped: false, boundReached: false } as never, limit);
    // the other period already holds two runs
    const made: string[] = [];
    for (const n of [1, 2]) {
      const id = randomUUID();
      void n;
      const a = await r.ports.store.create(CLIENT, "task", { id,
        client: CLIENT, agent: "copywriter", artifact: "copy-deliverable",
        step: "start", version: 1, todo: "x", builtFrom: [],
        period: OTHER, state: "done",
        createdAt: "2026-12-06T09:00:00.000Z" } as never);
      const b = await r.ports.store.create(CLIENT, "agent-run", {
        id: randomUUID(),
        client: CLIENT, task: id, agent: "copywriter",
        model: "none", state: "done", usage: { inputTokens: 0,
          outputTokens: 0, cachedTokens: 0 }, actualCost: 0,
        startedAt: "2026-12-06T09:00:00.000Z",
        endedAt: "2026-12-06T09:00:00.000Z" } as never);
      for (const x of [a, b]) if (!x.ok) made.push(x.message);
    }
    expect(made).toEqual([]);
    expect(await go(2)).toBe("bound");
  });
});
