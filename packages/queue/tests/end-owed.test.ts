// A unit whose end cannot be written gives its slot back at once, is
// tried on its own slow clock, gets one row for the team at the third
// miss, and is never run again meanwhile.
import { describe, expect, it } from "vitest";
import { enqueue, getUnit, QUEUE_DEFAULTS, runWorker, type Handler }
  from "../src";
import { freshQueue, hand } from "./kit";

const s = { ...QUEUE_DEFAULTS, perClient: 2 };
const tick = () => new Promise((f) => setTimeout(f, 5));

describe("an end that can never be written", () => {
  it("blocks nothing, is told once, and is not run again", async () => {
    const db = await freshQueue(), now = hand();
    for (const id of ["bad1", "bad2", "good"]) {
      await enqueue(db, now, { id, client: "acme-co", kind: "work" });
      now.add(1);
    }
    const runs: string[] = [];
    const work: Handler = {
      plan: () => ({ needs: [], costCeilingMicros: 10 }),
      run: async (u) => {
        runs.push(u.id);
        // a cost the books cannot take: a fault that lasts
        return { ok: true, done: true, costMicros: u.id === "good" ? 3 : 12.5 };
      } };
    const told: string[] = [];
    const stop = new AbortController();
    const done = runWorker({ db, now, id: "w", slots: 2, settings: s,
      handlers: { work }, idleMs: 5,
      onStuck: async (u) => { told.push(u.id); } }, stop.signal);
    const until = async (ok: () => Promise<boolean>) => {
      for (let i = 0; i < 600; i += 1) {
        if (await ok()) return true;
        // the worker's clock runs on: a minute for each look
        now.add(60_000);
        await tick();
      }
      return false;
    };
    expect(await until(async () =>
      (await getUnit(db, "good"))?.state === "done")).toBe(true);
    expect(await until(async () => told.length === 2)).toBe(true);
    await until(async () => false);
    expect(told.sort()).toEqual(["bad1", "bad2"]);
    expect(runs.sort()).toEqual(["bad1", "bad2", "good"]);
    stop.abort();
    await done;
  }, 60_000);
});
