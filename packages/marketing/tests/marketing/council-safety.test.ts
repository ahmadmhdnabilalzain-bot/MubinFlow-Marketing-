// What the live gate (LEDGER 4mq) reads from the council: the input
// checks as a list, the worst case of a run, and the switch for repair.
import { describe, expect, it } from "vitest";
import { councilWorstCase } from "../../src/marketing/services/council-worst";
import {
  marketingCouncilPreflight, marketingRunCouncil,
} from "../../src/marketing";
import { input, member, resetJudge, three } from "./council-kit";

const seeded = () => { let n = 0; return () => ((n += 1) * 0.37) % 1; };

describe("the input checks as a list", () => {
  it("find nothing wrong with a sound order and seats", () => {
    expect(marketingCouncilPreflight(input, three())).toEqual([]);
  });
  it("find every problem at once, with the run's own words", () => {
    const bad = { ...input, job: "C-0001-J001",
      statements: input.statements.slice(0, 2) };
    const seats = [member("alpha", { model: "haiku-x", vendor: "a" }),
      member("beta", { model: "haiku-x", vendor: "a" })];
    const got = marketingCouncilPreflight(bad, seats);
    expect(got.join("\n")).toMatch(/2 strategy statements/);
    expect(got.join("\n")).toMatch(/no cheap seat/);
    expect(got.join("\n")).toMatch(/only 2 members/);
    expect(got.join("\n")).toMatch(/one model/);
  });
  it("are the same refusals the run gives", async () => {
    resetJudge();
    const bad = { ...input, statements: input.statements.slice(0, 2) };
    const r = await marketingRunCouncil(bad, three(), { rng: seeded() });
    expect(r.refusedWhy).toBe(marketingCouncilPreflight(bad, three())[0]);
  });
});

describe("the worst case of a run", () => {
  const PHASE = { brainstorm: 1, draft: 2, review: 3, distinct: 4,
    bench: 5 };
  const priced = (id: string, scale: number, vendor = id) => ({
    ...member(id, { vendor }), worstAskUsd: (p: keyof typeof PHASE) =>
      scale * PHASE[p] });
  it("holds every planned ask at its phase ceiling, none doubled", () => {
    const w = councilWorstCase(input, [priced("a", 0.01),
      priced("b", 0.01), priced("c", 0.01)], "b");
    expect(w.unknown).toEqual([]);
    expect(w.seats[0]!.asks).toEqual({ brainstorm: 1, draft: 3, review: 3,
      bench: 1, confirm: 4 });
    expect(w.seats[1]!.asks).toEqual({ brainstorm: 1, draft: 3, review: 3,
      distinct: 3, bench: 1, confirm: 8 });
    // brainstorm 1 + draft 3x2 + review 3x3 + bench 5 = 21 units, and
    // one repair of each phase (am-11): 1 + 2 + 3 + 5 = 11 units more
    // and every confirmation ask of the ruling at the review ceiling
    expect(w.seats[0]!.usd).toBeCloseTo(0.21 + 0.11 + 4 * 0.03, 9);
    expect(w.seats[1]!.usd).toBeCloseTo(0.32 + 4 * 0.04 + 8 * 0.03, 9);
  });
  it("adds two slips for each seat at its largest ceiling", () => {
    const w = councilWorstCase(input, [priced("a", 0.01),
      priced("b", 0.01), priced("c", 0.01)], "b");
    expect(w.slips.asks).toBe(6);
    expect(w.slips.usd).toBeCloseTo(3 * 2 * 0.05, 9);
    const seats = w.seats.reduce((a, s) => a + s.usd, 0);
    expect(w.usd).toBeCloseTo(seats + 0.3, 9);
  });
  it("puts the judge's rounds on the creative director's seat", () => {
    const w = councilWorstCase(input, [priced("a", 1),
      priced("gemini-creative-director", 1), priced("c", 1)]);
    expect(w.seats.map((s) => s.asks["distinct"])).toEqual([undefined, 3,
      undefined]);
  });
  it("names a seat that says nothing of its cost", () => {
    const w = councilWorstCase(input, [priced("a", 1), member("b"),
      priced("c", 1)]);
    expect(w.unknown).toEqual(["b"]);
  });
  it("asks for a prompt that grows from brainstorm to review", () => {
    const sizes: Record<string, number> = {};
    const m = { ...member("a"), worstAskUsd: (p: string, n: number) => {
      sizes[p] = Math.max(sizes[p] ?? 0, n); return 0; } };
    councilWorstCase(input, [m as never]);
    expect(sizes["draft"]! - sizes["brainstorm"]!).toBe(16_000);
    expect(sizes["review"]! - sizes["brainstorm"]!).toBe(30_000);
    expect([sizes["distinct"], sizes["bench"]]).toEqual([8_200, 8_200]);
    expect(sizes["brainstorm"]).toBeGreaterThan(1_000);
  });
});

describe("repair can be switched off, and only then", () => {
  it("asks a seat once more by default and not when off", async () => {
    resetJudge();
    const slip = (m: ReturnType<typeof member>) => ({ ...m,
      async ask(a: Parameters<typeof m.ask>[0]) {
        return a.phase === "draft" && !a.prompt.includes("REPAIR")
          ? { text: "not json", costUsd: 0 } : m.ask(a);
      } });
    const on = three();
    on[0] = slip(on[0]!);
    const r1 = await marketingRunCouncil(input, on, { rng: seeded() });
    expect(r1.repairs?.[0]?.fixed).toBe(true);
    resetJudge();
    const off = three();
    off[0] = slip(off[0]!);
    const r2 = await marketingRunCouncil(input, off, { rng: seeded(),
      repair: false });
    expect(r2.repairs).toBeUndefined();
    expect(r2.seats[0]!.failures).toHaveLength(1);
  });
});
