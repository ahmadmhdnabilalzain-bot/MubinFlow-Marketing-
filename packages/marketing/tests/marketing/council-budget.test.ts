// The run-wide failure budget of two (LEDGER 4mq): a 5xx retry, a
// repair turn or a failed ask counts one slip, shared by all seats; the
// third holds the run, so a fault costs a call or two, never the run.
import { describe, expect, it } from "vitest";
import {
  MarketingCouncilRun, MARKETING_COUNCIL_FAILURES_MAX,
} from "@payroll/contract";
import { marketingRunCouncil } from "../../src/marketing";
import { input, member, resetJudge, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };
const go = (m: ReturnType<typeof three>, repair = true) =>
  marketingRunCouncil(input, m, { rng: seeded(), repair });
type M = ReturnType<typeof member>;
/** The seat's first draft answer is not JSON; a repair is answered. */
const slips = (m: M): M & { drafts: () => number } => {
  let n = 0;
  return { ...m, drafts: () => n, async ask(a) {
    if (a.phase === "draft") n += 1;
    return a.phase === "draft" && !a.prompt.includes("REPAIR")
      ? { text: "not json", costUsd: 0.01 } : m.ask(a);
  } };
};

describe("the failure budget", () => {
  it("is two", () => {
    expect(MARKETING_COUNCIL_FAILURES_MAX).toBe(2);
  });
  it("lets two repairs by different seats through, and counts them",
    async () => {
      resetJudge();
      const m = three();
      m[0] = slips(m[0]!);
      m[1] = slips(m[1]!);
      const r = await go(m);
      expect(r.status).toBe("accepted");
      expect(r.repairs).toHaveLength(2);
      expect(r.failureBudget).toEqual({ limit: 2, used: 2, held: false });
      expect(MarketingCouncilRun.safeParse(r).success).toBe(true);
    });
  it("holds the run on the third slip, with no further ask", async () => {
    resetJudge();
    const m = [slips(three()[0]!), slips(three()[1]!), slips(three()[2]!)];
    const r = await go(m);
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/failure budget of 2 is spent/);
    expect(r.refusedWhy).toMatch(/a run again pays only for what is missing/);
    expect(r.failureBudget).toMatchObject({ limit: 2, held: true });
    const repairs = m.flatMap((x) => x.calls ?? []).length;
    expect(repairs).toBeGreaterThan(0);
    // two repair asks were made, the third was not: 3 first asks + 2
    const drafts = m.reduce((a, x) => a + x.drafts(), 0);
    expect(drafts).toBe(5);
    expect(r.repairs).toHaveLength(2);
    expect(r.phaseMs.review).toBe(0);
  });
  it("counts a seat that gives no answer as a slip", async () => {
    resetJudge();
    const m = [...three(), member("delta", { vendor: "openai",
      fail: "draft" })];
    const r = await go(m);
    expect(r.status).toBe("accepted");
    expect(r.failureBudget).toEqual({ limit: 2, used: 1, held: false });
    expect(r.seats[3]!.failures).toHaveLength(1);
  });
  it("holds the run when failed asks and repairs pass two", async () => {
    resetJudge();
    const m = [slips(three()[0]!), slips(three()[1]!), three()[2]!,
      member("delta", { vendor: "openai", fail: "draft" })];
    const r = await go(m);
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/failure budget/);
  });
  it("counts a retry a seat asks for, and refuses the third", async () => {
    resetJudge();
    const allowed: boolean[] = [];
    const seat = (id: string): M => { const b = member(id);
      return { ...b, async ask(a) {
        if (a.phase === "brainstorm") allowed.push(a.retry?.() === true);
        return b.ask(a);
      } }; };
    const r = await go([seat("alpha"), seat("beta"), seat("gamma")]);
    expect(allowed).toEqual([true, true, false]);
    expect(r.status).toBe("accepted");
    expect(r.failureBudget).toEqual({ limit: 2, used: 2, held: false });
  });
  it("holds the run when a refused retry leaves the ask failed",
    async () => {
      resetJudge();
      const seat = (id: string, last: boolean): M => { const b = member(id);
        return { ...b, async ask(a) {
          if (a.phase === "draft") {
            if (a.retry?.() !== true && last) throw new Error("HTTP 524");
          }
          return b.ask(a);
        } }; };
      const r = await go([seat("alpha", false), seat("beta", false),
        seat("gamma", true)]);
      expect(r.status).toBe("refused");
      expect(r.failureBudget).toMatchObject({ used: 3, held: true });
    });
  it("counts nothing when nothing went wrong, and writes nothing",
    async () => {
      resetJudge();
      const r = await go(three());
      expect(r.failureBudget).toBeUndefined();
    });
  it("does not count a repair that is switched off", async () => {
    resetJudge();
    const m = three();
    m[0] = slips(m[0]!);
    const r = await go(m, false);
    expect(r.failureBudget).toBeUndefined();
  });
});
