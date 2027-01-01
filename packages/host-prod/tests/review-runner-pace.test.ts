// Review: the runner's ticks keep their pace, so work asked for "every
// minute" is not asked a tick's own length later each time.
import { describe, expect, it } from "vitest";
import { serveRunner } from "../src/runner";
import { freshDb, host } from "./kit";

describe("the runner's pace", () => {
  it("does not add a long tick to the wait before the next", async () => {
    const h = await host(await freshDb(), { now: () => Date.now() });
    const at: number[] = [], stop = new AbortController();
    const slow = { id: "slow", agent: "operations-manager" as const,
      everyMs: 1, run: async () => {
      at.push(Date.now());
      await new Promise((done) => setTimeout(done, 2000));
      if (at.length === 3) stop.abort();
    } };
    await serveRunner(h, stop.signal, { id: "t", tickMs: 3000,
      wiring: { steps: [slow] } });
    // with the tick added the gap would be 5 s or more
    expect(at[2]! - at[1]!).toBeLessThan(4500);
    await h.close();
  }, 60_000);
});
