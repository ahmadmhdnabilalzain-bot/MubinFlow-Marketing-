import { describe, expect, it } from "vitest";
import { Budget, OUT_TOKENS, priceOf } from "../src/budget";
import { TASK, fakeHost, make, scripted } from "./kit";

const limits = (maxCostMicros: number) => ({ maxTurns: 20, maxSeconds: 60,
  maxCostMicros });
const usage = (i: number, o: number, c: number) => ({ inputTokens: i,
  outputTokens: o, cachedTokens: c });

describe("the cost estimate", () => {
  it("prices a model by its family, and an unknown one as the top", () => {
    expect(priceOf("claude-haiku-5-5").output).toBeLessThan(
      priceOf("claude-sonnet-5-5").output);
    expect(priceOf("claude-sonnet-5-5").output).toBeLessThan(
      priceOf("claude-opus-5-5").output);
    expect(priceOf("something-new")).toEqual(priceOf("claude-opus-5-5"));
  });
  it("prices the first turn from the whole start, the next from cache",
    () => {
      const b = new Budget(limits(10_000_000), "claude-sonnet-5-5", 30_000);
      const first = b.nextMicros();
      b.turn(usage(10_000, 100, 0));
      b.carry(3_000);
      const second = b.nextMicros();
      expect(first).toBeGreaterThan(OUT_TOKENS * priceOf(
        "claude-sonnet-5-5").output);
      expect(second).toBeLessThan(first);
      expect(b.spentMicros()).toBe(10_000 * 3 + 100 * 15);
    });
  it("says a turn would pass the limit before it is paid for", () => {
    const b = new Budget(limits(100_000), "claude-opus-5-5", 90_000);
    expect(b.wouldPass()).toBe(true);
    expect(b.why()).toMatch(/^limit: cost estimate/);
    const ok = new Budget(limits(10_000_000), "claude-opus-5-5", 90_000);
    expect(ok.wouldPass()).toBe(false);
  });
});

describe("a run past its limit is stopped before the turn", () => {
  const task = { ...TASK, agent: "copywriter", artifact: "website-copy" };
  it("does not start a run whose first turn would pass the limit",
    async () => {
      const s = scripted(async () => undefined);
      const { runner, events } = make(s, limits(1_000));
      const r = await runner.run(task.client, { task: task as never,
        tools: fakeHost().host });
      expect(s.seen).toHaveLength(0);
      expect(r.ok && r.run.state).toBe("failed");
      const end = events.find((e) => e.kind === "end");
      expect(end).toMatchObject({ state: "failed",
        reason: expect.stringContaining("limit: cost estimate") });
    });
  it("stops between turns when the next one would pass the limit",
    async () => {
      let calls = 0;
      const s = scripted(async (r) => {
        for (let i = 0; i < 6; i += 1) {
          r.emit({ kind: "turn", turns: i + 1, costMicros: 0,
            usage: usage(20_000 * (i + 1), 300 * (i + 1), 0) });
          await r.dispatch("read", { path: "copywriter/SKILL.md" });
          calls += 1;
          if (r.signal.aborted) return { reason: "aborted" as const };
        }
      });
      // enough for the first turn, then not for the third
      const { runner, events } = make(s, limits(250_000));
      await runner.run(task.client, { task: task as never,
        tools: fakeHost().host });
      expect(calls).toBeGreaterThan(0);
      expect(calls).toBeLessThan(6);
      const end = events.find((e) => e.kind === "end");
      expect(end).toMatchObject({ state: "failed",
        reason: expect.stringContaining("limit: cost estimate") });
    });
  it("lets a run inside its limit finish", async () => {
    const s = scripted(async (r) => {
      r.emit({ kind: "turn", turns: 1, costMicros: 0,
        usage: usage(1_000, 100, 0) });
      await r.dispatch("read", { path: "copywriter/SKILL.md" });
    });
    const { runner, events } = make(s, limits(5_000_000));
    await runner.run(task.client, { task: task as never,
      tools: fakeHost().host });
    expect(events.find((e) => e.kind === "end")).toMatchObject({
      state: "done", reason: "finished" });
  });
});

describe("the price of a Gemini model", () => {
  it("is the gateway's table, not Claude's top price", () => {
    expect(priceOf("gemini-4-carbon")).toMatchObject({ input: 4,
      output: 20 });
    expect(priceOf("gemini-4-carbon").cacheRead).toBe(0.2);
    expect(priceOf("gemini-4-carbon").output).toBeLessThan(
      priceOf("claude-opus-5-5").output);
  });
});
