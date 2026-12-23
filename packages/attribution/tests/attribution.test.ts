import { describe, expect, it } from "vitest";
import {
  attribute,
  firstTouch,
  lastTouch,
  linear,
  markov,
  removalEffects,
  shapley,
  timeDecay,
  type Journey,
} from "../src";

const j = (path: string[], converted: boolean, value?: number): Journey =>
  value === undefined ? { path, converted } : { path, converted, value };

// Hand-computed: P(conv)=1/2; removing A leaves 1/3, removing B leaves 0.
const small = [j(["A", "B"], true), j(["A"], false), j(["B"], true),
  j(["B"], false)];

describe("heuristics", () => {
  const js = [j(["A", "B", "C"], true), j(["B"], true, 3), j(["A"], false)];
  it("first and last touch", () => {
    expect(firstTouch(js)).toEqual({ A: 1, B: 3 });
    expect(lastTouch(js)).toEqual({ C: 1, B: 3 });
  });
  it("linear splits evenly", () => {
    const c = linear(js);
    expect(c.A).toBeCloseTo(1 / 3);
    expect(c.C).toBeCloseTo(1 / 3);
    expect(c.B).toBeCloseTo(1 / 3 + 3);
  });
  it("time decay halves per half-life", () => {
    const c = timeDecay([{ path: ["A", "B"], days: [0, 7], converted: true }]);
    expect(c.A).toBeCloseTo(1 / 3);
    expect(c.B).toBeCloseTo(2 / 3);
  });
});

describe("markov", () => {
  it("removal effects match hand calculation", () => {
    const re = removalEffects(small);
    expect(re.A).toBeCloseTo(1 / 3);
    expect(re.B).toBeCloseTo(1);
  });
  it("credit sums to conversions", () => {
    const c = markov(small);
    expect(c.A).toBeCloseTo(0.5);
    expect(c.B).toBeCloseTo(1.5);
  });
});

describe("shapley", () => {
  it("matches hand calculation", () => {
    const c = shapley(small);
    expect(c.A).toBeCloseTo(0.5);
    expect(c.B).toBeCloseTo(1.5);
  });
  it("shares equally when channels are symmetric", () => {
    const c = shapley([j(["A"], true), j(["B"], true), j(["A", "B"], true)]);
    expect(c.A).toBeCloseTo(1.5);
    expect(c.B).toBeCloseTo(1.5);
  });
  it("does not fail above the coalition sum's limit", () => {
    const many = Array.from({ length: 15 }, (_, i) => j(["c" + i], true));
    expect(shapley(many).c0).toBeCloseTo(1);
  });
});

describe("report", () => {
  it("states contribution not cause and points to lift", () => {
    const r = attribute(small);
    expect(r.note).toContain("contribution, not cause");
    expect(r.note).toContain("packages/lift");
    expect(r.conversions).toBe(2);
    expect(r.totalValue).toBe(2);
  });
});
