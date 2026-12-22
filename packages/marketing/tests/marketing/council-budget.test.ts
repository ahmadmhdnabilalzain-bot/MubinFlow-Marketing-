// Each seat's failure budget of two (LEDGER 4mq, per seat since 4za): a
// 5xx retry, a second repair turn in a phase or a failed ask counts one
// slip for that seat (its first repair per phase is free); a seat's
// third holds the run, so one bad seat never eats another's budget.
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
  it("lets a repair in every seat through, free of the budget (am-11)",
    async () => {
      resetJudge();
      const m = three().map(slips);
      const r = await go(m);
      expect(r.status).toBe("accepted");
      expect(r.repairs).toHaveLength(3);
      expect(r.repairs!.every((x) => x.fixed)).toBe(true);
      expect(r.failureBudget).toBeUndefined();
      expect(MarketingCouncilRun.safeParse(r).success).toBe(true);
    });
  it("still drops a seat whose second answer in a phase fails (am-11)",
    async () => {
      resetJudge();
      const bad = (b: M): M => ({ ...b, async ask(a) {
        return a.phase === "draft" ? { text: "not json", costUsd: 0.01 }
          : b.ask(a);
      } });
      const m = [...three(), bad(member("delta", { vendor: "openai" }))];
      const r = await go(m);
      expect(r.status).toBe("accepted");
      expect(r.repairs).toHaveLength(1);
      expect(r.repairs![0]).toMatchObject({ seat: "delta", fixed: false });
      expect(r.seats[3]!.failures).toHaveLength(1);
    });
  it("gives each seat its own budget: three lost seats do not hold",
    async () => {
      resetJudge();
      const lost = (id: string) => member(id, { vendor: "openai",
        fail: "draft" });
      const wide = { ...input, statements: [...input.statements,
        ...[9, 10, 11, 12].map((n) => ({ id: `S${n}`,
          text: `Strategy statement number ${n}.` }))] };
      const r = await marketingRunCouncil(wide, [...three(), lost("d1"),
        lost("d2"), lost("d3")], { rng: seeded(), repair: true });
      expect(r.failureBudget).toEqual({ limit: 2, used: 3, held: false });
      expect(r.refusedWhy ?? "").not.toMatch(/failure budget/);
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
  it("counts a retry a seat asks for, and refuses its third", async () => {
    resetJudge();
    const allowed: boolean[] = [];
    const b = member("alpha");
    const greedy: M = { ...b, async ask(a) {
      if (a.phase === "brainstorm") {
        for (let n = 0; n < 3; n += 1) allowed.push(a.retry?.() === true);
      }
      return b.ask(a);
    } };
    const r = await go([greedy, member("beta"), member("gamma")]);
    expect(allowed).toEqual([true, true, false]);
    expect(r.status).toBe("accepted");
    expect(r.failureBudget).toEqual({ limit: 2, used: 2, held: false });
  });
  it("holds the run when a seat fails past its own budget", async () => {
    resetJudge();
    const b = member("gamma");
    const lost: M = { ...b, async ask(a) {
      if (a.phase === "draft") {
        while (a.retry?.() === true) { /* spend the seat's two */ }
        throw new Error("HTTP 524");
      }
      return b.ask(a);
    } };
    const r = await go([member("alpha"), member("beta"), lost]);
    expect(r.status).toBe("refused");
    expect(r.refusedWhy).toMatch(/failure budget of 2 is spent for seat/);
    expect(r.refusedWhy).toMatch(/a run again pays only for what is/);
    expect(r.failureBudget).toMatchObject({ limit: 2, held: true });
    expect(r.phaseMs.review).toBe(0);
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
