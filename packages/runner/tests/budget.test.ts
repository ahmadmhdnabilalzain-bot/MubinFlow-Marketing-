import { describe, expect, it } from "vitest";
import { Budget, costFlag, OUT_TOKENS, priceOf } from "../src/budget";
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
  it("holds the expected cost of a run, and refuses nothing (4ui)", () => {
    const b = new Budget(limits(100_000), "claude-opus-5-5", 90_000);
    expect(b.expectedMicros()).toBe(100_000);
    expect("wouldPass" in b).toBe(false);
  });
});

describe("a run over its expected cost is flagged, never stopped (4ui)",
  () => {
    const task = { ...TASK, agent: "copywriter", artifact: "website-copy" };
    it("flags a cold cache write with its reason", () => {
      const f = costFlag(100_000, 400_000, 1, usage(2_000, 100, 0), 30_000);
      expect(f).toMatch(/cold cache write/);
      expect(f).toMatch(/over the expected 100000/);
    });
    it("flags long output, and says nothing within half over", () => {
      expect(costFlag(100_000, 400_000, 1, usage(500, 9_000, 0)))
        .toMatch(/output longer than expected/);
      expect(costFlag(100_000, 149_000, 1, usage(500, 9_000, 0)))
        .toBeUndefined();
      expect(costFlag(Number.POSITIVE_INFINITY, 9e9, 1,
        usage(1, 1, 0))).toBeUndefined();
    });
    it("runs to the end past its expected cost, and files the flag",
      async () => {
        let turns = 0;
        const s = scripted(async (r) => {
          for (let i = 0; i < 6; i += 1) {
            turns += 1;
            r.emit({ kind: "turn", turns: i + 1, costMicros: 9_000_000,
              usage: usage(20_000 * (i + 1), 300 * (i + 1), 0) });
            await r.dispatch("read", { path: "copywriter/SKILL.md" });
          }
          return { reason: "finished" as const, turns: 6,
            costMicros: 9_000_000, usage: usage(120_000, 1_800, 0) };
        });
        const { runner, events } = make(s, limits(1_000));
        await runner.run(task.client, { task: task as never,
          tools: fakeHost().host });
        expect(turns).toBe(6);
        const end = events.find((e) => e.kind === "end");
        expect(end).toMatchObject({ state: "done", reason: "finished",
          expectedCostMicros: 1_000,
          costFlag: expect.stringContaining("over the expected 1000") });
      });
  });

describe("the price of a model that is not Claude (LEDGER 4na, 4nb)", () => {
  it("is the top price: no other model runs a seat", () => {
    expect(priceOf("gemini-4-carbon")).toEqual(priceOf("claude-opus-5-5"));
  });
});
