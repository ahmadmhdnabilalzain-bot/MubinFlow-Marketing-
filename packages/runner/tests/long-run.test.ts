// A run goes on past an hour or two hundred turns, and it is seen: one
// alarm with the order, the cost so far and its last words, and the
// money spent written while it runs.
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LongRun } from "../src/long-run";
import { END, TASK, fakeHost, make, scripted } from "./kit";

afterEach(() => vi.useRealTimers());
const turn = (turns: number) => ({ kind: "turn" as const, turns,
  costMicros: turns * 10, usage: END.usage });

async function run(s: ReturnType<typeof scripted>, ms = 0) {
  const told: LongRun[] = [];
  const { runner, events } = make(s, undefined, undefined,
    { onLong: (a: LongRun) => { told.push(a); } });
  const going = runner.run(TASK.client, { task: TASK,
    tools: fakeHost().host });
  if (ms) await vi.advanceTimersByTimeAsync(ms);
  return { r: await going, told, events };
}

describe("a long run", () => {
  it("raises one alarm past 200 turns and goes on", async () => {
    const g = await run(scripted(async (req) => {
      req.emit({ kind: "message", text: "still comparing the pages" });
      for (let n = 1; n <= 205; n++) req.emit(turn(n));
      return { turns: 205 };
    }));
    expect(g.told).toHaveLength(1);
    expect(g.told[0]).toMatchObject({ client: TASK.client, run: TASK.id,
      turns: 201, last: "still comparing the pages" });
    expect(g.told[0]!.costMicros).toBeGreaterThanOrEqual(2010);
    expect(g.r.ok && g.r.run.state).toBe("done");
  });
  it("raises it at one hour even when nothing is said", async () => {
    vi.useFakeTimers();
    const g = await run(scripted(async () => {
      await new Promise((ok) => setTimeout(ok, 3_700_000));
      return { turns: 1 };
    }), 3_700_000);
    expect(g.told).toHaveLength(1);
    expect(g.told[0]!.seconds).toBeGreaterThanOrEqual(3600);
  });
  it("writes the money spent at each turn, not only at the end",
    async () => {
      const g = await run(scripted(async (req) => {
        req.emit(turn(1)); req.emit(turn(2));
        return { turns: 2 };
      }));
      const turns = g.events.filter((e) => e.kind === "turn");
      expect(turns.map((e) => e.kind === "turn" && e.turns))
        .toEqual([1, 2]);
      expect(g.told).toEqual([]);
    });
});
