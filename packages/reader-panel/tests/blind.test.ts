import { describe, expect, it } from "vitest";
import type { ModelSession } from "@payroll/marketing-runner";
import { blindCheck } from "../src/blind";

const limits = { maxTurns: 2, maxSeconds: 5, maxCostMicros: 1000 };
const end = { reason: "finished" as const, turns: 1, costMicros: 10,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
const say = (...answers: unknown[]): ModelSession & { n: number } => {
  const s = { n: 0, run: async (r: Parameters<ModelSession["run"]>[0]) => {
    const a = answers[s.n++];
    if (a !== undefined) await r.dispatch("submit_check", a);
    return end;
  } };
  return s;
};
const q = { role: "Reader of a product shot", question: "Is it right?",
  material: "a jar" };
const go = (s: ModelSession, pictures?: string[]) => blindCheck(
  { client: "demo", session: s, model: "m", limits,
      ...(pictures ? { pictures } : {}) }, q);

describe("blind reader", () => {
  it("clears only on `clear`", async () => {
    const r = await go(say({ verdict: "clear", why: "matches" }));
    expect(r).toMatchObject({ clear: true, verdict: "clear" });
  });
  it("stop and unsure are both stops", async () => {
    for (const verdict of ["stop", "unsure"] as const) {
      const r = await go(say({ verdict, why: "x" }));
      expect(r.clear).toBe(false);
      expect(r.verdict).toBe(verdict);
    }
  });
  it("retries once, then fails closed", async () => {
    const s = say({ nope: 1 }, undefined);
    const r = await go(s);
    expect(s.n).toBe(2);
    expect(r).toMatchObject({ clear: false, verdict: "failed" });
    const ok = await go(say({ nope: 1 }, { verdict: "clear", why: "ok" }));
    expect(ok.clear).toBe(true);
  });
  it("offers pictures through view_picture only when given", async () => {
    const seen: string[][] = [];
    const shown: number[] = [];
    const s: ModelSession = { run: async (r) => {
      seen.push(r.tools.map((t) => t.name));
      for (const n of [1, 9]) {
        shown.push((await r.dispatch("view_picture", { n })).images.length);
      }
      await r.dispatch("submit_check", { verdict: "clear", why: "ok" });
      return end;
    } };
    await go(s, ["/tmp/a.png"]);
    expect(shown).toEqual([1, 0]);
    expect(seen[0]).toContain("view_picture");
  });
});
