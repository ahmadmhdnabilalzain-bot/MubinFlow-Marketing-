// What the live gate (LEDGER 4mq) reads from the council: the input
// checks as a list, the worst case of a run, and the switch for repair.
import { describe, expect, it } from "vitest";
import {
  askCount, councilWorstCase,
} from "../../src/marketing/services/council-worst";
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
      member("beta", { model: "b-model", vendor: "a" })];
    const got = marketingCouncilPreflight(bad, seats);
    expect(got.join("\n")).toMatch(/2 strategy statements/);
    expect(got.join("\n")).toMatch(/no cheap seat/);
    expect(got.join("\n")).toMatch(/only 2 members/);
    expect(got.join("\n")).toMatch(/one vendor/);
  });
  it("are the same refusals the run gives", async () => {
    resetJudge();
    const bad = { ...input, statements: input.statements.slice(0, 2) };
    const r = await marketingRunCouncil(bad, three(), { rng: seeded() });
    expect(r.refusedWhy).toBe(marketingCouncilPreflight(bad, three())[0]);
  });
});

describe("the worst case of a run", () => {
  const priced = (id: string, usd: number, vendor = id) => ({
    ...member(id, { vendor }), worstCallUsd: () => usd });
  it("counts every ask of every seat, repairs and refills included", () => {
    expect(askCount(false)).toBe(2 * (4 + 2 * 2));
    expect(askCount(true)).toBe(2 * (4 + 2 * 2 + 3));
    const w = councilWorstCase(input, [priced("a", 0.1), priced("b", 0.2),
      priced("c", 0.3)], "b");
    expect(w.unknown).toEqual([]);
    expect(w.seats.map((s) => s.asks)).toEqual([16, 22, 16]);
    expect(w.usd).toBeCloseTo(16 * 0.1 + 22 * 0.2 + 16 * 0.3, 6);
  });
  it("puts the judge's rounds on the creative director's seat", () => {
    const w = councilWorstCase(input, [priced("a", 1),
      priced("gemini-creative-director", 1), priced("c", 1)]);
    expect(w.seats.map((s) => s.asks)).toEqual([16, 22, 16]);
  });
  it("names a seat that says nothing of its cost", () => {
    const w = councilWorstCase(input, [priced("a", 1), member("b"),
      priced("c", 1)]);
    expect(w.unknown).toEqual(["b"]);
  });
  it("asks the seat for a prompt as long as the order", () => {
    const sizes: number[] = [];
    const m = { ...member("a"), worstCallUsd: (n: number) => {
      sizes.push(n); return 0; } };
    councilWorstCase(input, [m]);
    expect(sizes[0]).toBeGreaterThan(JSON.stringify(input).length);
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
