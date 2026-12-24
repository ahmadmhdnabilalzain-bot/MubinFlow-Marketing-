// A paid practice run stops itself at its limit before the next call,
// proved with stand-in sessions: nothing here reaches a model.
import { describe, expect, it } from "vitest";
import type { ModelSession } from "@payroll/marketing-runner";
import { spendMeter } from "../src/practice/meter";

const ASK = { system: "", first: "", model: "m" } as never;

function paid(...usd: number[]) {
  let made = 0;
  const session: ModelSession = { run: async () => {
    const cost = usd[Math.min(made++, usd.length - 1)]!;
    return { reason: "finished", turns: 1, costMicros: cost * 1e6,
      usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 } };
  } };
  return { session, made: () => made };
}

describe("the spend limit of a practice run", () => {
  it("refuses the call that could pass the limit, before it", async () => {
    const p = paid(0.6);
    const s = spendMeter(2, 0.5).capped(p.session);
    await s.run(ASK);
    await s.run(ASK);
    // 1.2 spent; the next could cost as much as the dearest: 0.6
    await s.run(ASK);
    await expect(s.run(ASK)).rejects.toThrow("spend limit of 2 dollars");
    expect(p.made()).toBe(3);
  });

  it("holds room for the calls still running", async () => {
    const p = paid(0.5);
    const s = spendMeter(1.2, 0.5).capped(p.session);
    const all = await Promise.allSettled([1, 2, 3, 4].map(() =>
      s.run(ASK)));
    expect(all.filter((x) => x.status === "fulfilled")).toHaveLength(2);
    expect(p.made()).toBe(2);
  });

  it("is shared by every session of the run", async () => {
    const meter = spendMeter(1, 0.5);
    const a = paid(0.7);
    const b = paid(0.1);
    await meter.capped(a.session).run(ASK);
    await expect(meter.capped(b.session).run(ASK)).rejects.toThrow("limit");
    expect(b.made()).toBe(0);
  });

  it("gives nothing without a limit", () => {
    expect(() => spendMeter(Number.NaN)).toThrow("PRACTICE_LIMIT_USD");
    expect(() => spendMeter(0)).toThrow("PRACTICE_LIMIT_USD");
  });
});
