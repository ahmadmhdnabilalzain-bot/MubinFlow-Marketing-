import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  MARKETING_EXPECTATION_TEXT, marketingExpectation,
  marketingExpectationLines,
} from "../../src/marketing/expectation";
import type {
  MarketingExpectationInput,
} from "../../src/marketing/expectation";
import { marketingMoneyToFils } from "../../src/marketing/plan-size";
import { CAPS, MIX, RATE, TABLE, TODAY, withCost } from "./e6-kit";

const base = (over: Partial<MarketingExpectationInput> = {}):
  MarketingExpectationInput => ({
  budget: "1000.00", multiplier: 3, rate: RATE,
  choice: { mode: "ticked", kinds: ["short-video", "image"] },
  mix: MIX, costTable: TABLE, today: TODAY, capabilities: CAPS,
  unitsEach: { "short-video": 15 }, ...over,
});
const run = (over?: Partial<MarketingExpectationInput>) => {
  const r = marketingExpectation(base(over));
  if (!r.ok) throw new Error(r.code);
  return r;
};

describe("marketingExpectation", () => {
  it("gives counts, lengths, costs and prices for ticked kinds", () => {
    const r = run();
    const v = r.perKind.find((k) => k.kind === "short-video")!;
    expect(v.lengthEachSeconds).toBe(15);
    expect(v.estimatedCost).toBe(1_800_000);
    expect(v.price).toBe("19.83");
    expect(v.count).toBe(Math.floor(40000 / 1983));
    expect(r.perKind.find((k) => k.kind === "image")?.lengthEachSeconds)
      .toBeUndefined();
  });
  it("takes the length from the cost row unless it is overridden", () => {
    const own = run({ unitsEach: {} });
    const v = own.perKind.find((k) => k.kind === "short-video")!;
    expect(v.lengthEachSeconds).toBe(15);
    const cut = run({ unitsEach: { "short-video": 5 } });
    expect(cut.perKind.find((k) => k.kind === "short-video")!
      .lengthEachSeconds).toBe(5);
    const tbl = { ...TABLE, rows: TABLE.rows.map((r) => (
      { ...r, defaultLength: 0 })) };
    const bad = marketingExpectation(base({ costTable: tbl }));
    expect(bad.ok ? "ok" : bad.code).toBe("bad-units");
  });
  it("is the same for the same inputs", () => {
    expect(run()).toEqual(run());
  });
  it("leaves out a kind no linked platform can carry", () => {
    const r = run({ choice: { mode: "ticked", kinds: ["long-video"] } });
    expect(r.perKind).toEqual([]);
    expect(r.leftOut[0]!.reason).toMatch(/platform/);
    expect(r.left).toBe("1000.00");
  });
  it("leaves out a kind the mix or the table does not know", () => {
    const r = run({ choice: { mode: "ticked", kinds: ["text", "carousel"] },
      capabilities: [...CAPS, { ...CAPS[0]!, contentKind: "text" }] });
    expect(r.leftOut.map((l) => l.kind)).toContain("text");
  });
  it("offers one piece when it costs more than its share", () => {
    const mix = { ...MIX, weights: [{ kind: "short-video" as const,
      weight: 1 }, { kind: "image" as const, weight: 5 }] };
    const r = run({ budget: "100.00", mix,
      unitsEach: { "short-video": 15, image: 10 } });
    const v = r.perKind.find((k) => k.kind === "short-video");
    expect(v?.count).toBe(1);
    expect(r.leftFils).toBeGreaterThanOrEqual(0);
  });
  it("leaves a kind out when the whole budget cannot pay one", () => {
    const r = run({ budget: "10.00" });
    expect(r.leftOut.some((l) => l.kind === "short-video")).toBe(true);
    expect(r.perKind.find((k) => k.kind === "short-video")).toBeUndefined();
  });
  it("lets the experts take every kind of the mix that fits", () => {
    const r = run({ choice: { mode: "experts" } });
    expect(r.perKind.map((k) => k.kind).sort())
      .toEqual(["image", "short-video"]);
  });
  it("refuses bad inputs with codes", () => {
    const code = (o: Partial<MarketingExpectationInput>) => {
      const r = marketingExpectation(base(o));
      return r.ok ? "ok" : r.code;
    };
    expect(code({ budget: "12" })).toBe("bad-budget");
    expect(code({ multiplier: 0 })).toBe("bad-multiplier");
    expect(code({ rate: { ...RATE, aedPerUsd: "0" } })).toBe("bad-rate");
    expect(code({ unitsEach: { image: 0 } })).toBe("bad-units");
    expect(code({})).toBe("ok");
  });
  it("does not depend on the order of the caller's lists", () => {
    const kinds = ["short-video", "image"] as const;
    const a = run({ choice: { mode: "ticked", kinds: [...kinds] } });
    const b = run({ choice: { mode: "ticked",
      kinds: [...kinds].reverse() } });
    expect(b).toEqual(a);
    const flipped = { ...MIX, weights: [...MIX.weights].reverse() };
    const tab = { ...TABLE, rows: [...TABLE.rows].reverse() };
    const caps = [...CAPS].reverse();
    expect(run({ mix: flipped, costTable: tab, capabilities: caps }))
      .toEqual(a);
    expect(run({ choice: { mode: "experts" }, mix: flipped }))
      .toEqual(run({ choice: { mode: "experts" } }));
  });
  it("orders by weight, heaviest first, then by kind", () => {
    const mix = { ...MIX, weights: [{ kind: "short-video" as const,
      weight: 1 }, { kind: "image" as const, weight: 1 }] };
    const r = run({ mix, budget: "500.00" });
    expect(r.perKind.map((k) => k.kind)).toEqual(["image", "short-video"]);
    const heavy = run({ budget: "500.00" });
    expect(heavy.perKind.map((k) => k.kind)).toEqual(["image",
      "short-video"]);
  });
  it("gives a price that rounds to nothing its own reason", () => {
    const r = run({ rate: { ...RATE, aedPerUsd: "0.00001" },
      choice: { mode: "ticked", kinds: ["image"] } });
    expect(r.perKind).toEqual([]);
    expect(r.leftOut[0]!.reason).toMatch(/rounds to nothing/);
    const none = run({ costTable: { ...TABLE,
      rows: [withCost(TABLE.rows[1]!, 0)] },
    choice: { mode: "ticked", kinds: ["image"] } });
    expect(none.leftOut[0]!.reason).toMatch(/no cost/);
  });
  it("refuses a bad number instead of throwing", () => {
    const rows = (n: number) => [withCost(TABLE.rows[1]!, n)];
    const c = (o: Partial<MarketingExpectationInput>) => {
      const r = marketingExpectation(base(o));
      return r.ok ? "ok" : r.code;
    };
    expect(c({ costTable: { ...TABLE, rows: rows(1.5) } }))
      .toBe("bad-cost");
    expect(c({ costTable: { ...TABLE, rows: rows(-1) } })).toBe("bad-cost");
    expect(c({ costTable: { ...TABLE,
      rows: rows(Number.NaN) } })).toBe("bad-cost");
    expect(c({ mix: { ...MIX, weights: [{ kind: "image", weight: 0 }] } }))
      .toBe("bad-weight");
    expect(c({ multiplier: 1.5 })).toBe("bad-multiplier");
  });
  it("refuses sums too large for money", () => {
    const rows = [withCost(TABLE.rows[1]!, Number.MAX_SAFE_INTEGER)];
    const r = marketingExpectation(base({ costTable: { ...TABLE, rows },
      multiplier: 1_000_000, unitsEach: { image: 1_000 },
      choice: { mode: "ticked", kinds: ["image"] } }));
    expect(r).toMatchObject({ ok: false, code: "too-large" });
    const w = marketingExpectation(base({ mix: { ...MIX, weights: [
      { kind: "image", weight: Number.MAX_SAFE_INTEGER },
      { kind: "short-video", weight: Number.MAX_SAFE_INTEGER }] } }));
    expect(w.ok || w.code).toBe("too-large");
  });
  it("uses the multiplier it is given, not its own", () => {
    const a = run({ multiplier: 1 }).perKind[0]!.price;
    const b = run({ multiplier: 5 }).perKind[0]!.price;
    expect(Number(b)).toBeGreaterThan(Number(a) * 4);
  });
  it("never prices above the budget; what is left is not negative", () => {
    fc.assert(fc.property(
      fc.integer({ min: 0, max: 5_000_000 }), fc.integer({ min: 1, max: 9 }),
      fc.integer({ min: 1, max: 60 }), fc.integer({ min: 1, max: 9 }),
      (fils, multiplier, secs, w) => {
        const budget = `${Math.floor(fils / 100)}.${
          String(fils % 100).padStart(2, "0")}`;
        const mix = { ...MIX, weights: [{ kind: "short-video" as const,
          weight: w }, { kind: "image" as const, weight: 3 }] };
        const r = run({ budget, multiplier, mix,
          unitsEach: { "short-video": secs } });
        const spent = r.perKind.reduce((a, k) =>
          a + k.count * marketingMoneyToFils(k.price)!, 0);
        expect(spent).toBeLessThanOrEqual(fils);
        expect(r.leftFils).toBe(fils - spent);
        expect(r.leftFils).toBeGreaterThanOrEqual(0);
      }));
  });
});

describe("the expectation text the set-up page shows (4h)", () => {
  it("says it is an estimate and that the plan is final, both ways", () => {
    expect(MARKETING_EXPECTATION_TEXT.en).toMatch(/estimate/);
    expect(MARKETING_EXPECTATION_TEXT.en).toMatch(/final numbers/);
    expect(MARKETING_EXPECTATION_TEXT.ar.length).toBeGreaterThan(40);
  });
  it("has a line for each kind, with the length of a video", () => {
    const r = run();
    const lines = marketingExpectationLines(r.perKind);
    expect(lines).toHaveLength(r.perKind.length);
    expect(lines.some((l) => /seconds each/.test(l))).toBe(true);
  });
});
