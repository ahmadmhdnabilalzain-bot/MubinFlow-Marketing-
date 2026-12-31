import { describe, expect, it } from "vitest";
import {
  enqueue, getUnit, QUEUE_DEFAULTS, setLimits, takeMore,
  workRound, type RunContext,
} from "../src";
import { freshQueue, hand } from "./kit";

const plan = { vendor: "model", keyId: "k", requests: 2, inputTokens: 100,
  outputTokens: 50, costCeilingMicros: 1000 };
const runOf = (state: string) => ({ ok: true, run: { id: "run-1", state,
  actualCost: 400, usage: { inputTokens: 80, outputTokens: 20,
    cachedTokens: 0 }, errorData: state === "failed" ? "bad" : undefined } });



describe("taking more in the middle of a run", () => {
  it("waits for room, and gives up past its bound", async () => {
    let t = 0;
    const answers = [{ ok: false as const, atMs: 5000, why: "x" },
      { ok: true as const, sec: 0, want: {} }];
    const ctx: RunContext = { more: async () => answers.shift()! };
    const slept: number[] = [];
    const ok = await takeMore(ctx, { vendor: "m", keyId: "k", want: {} },
      () => t, async (ms) => { slept.push(ms); t += ms; });
    expect(ok).toBe(true);
    expect(slept).toEqual([5000]);
    const never: RunContext = { more: async () => ({ ok: false,
      atMs: 9e9, why: "x" }) };
    expect(await takeMore(never, { vendor: "m", keyId: "k", want: {} },
      () => 0, async () => undefined, 1000)).toBe(false);
  });
});
