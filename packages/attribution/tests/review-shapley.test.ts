// Above 14 channels the report still comes, and names how its Shapley
// figures were worked out.
import { describe, expect, it } from "vitest";
import { attribute, shapley, type Journey } from "../src";

const j = (path: string[], value = 1): Journey =>
  ({ path, converted: true, value });
const names = (n: number) => Array.from({ length: n }, (_, i) => `c${i}`);

describe("many channels", () => {
  const js = [j(names(10), 100), j(names(20).slice(8), 60),
    j(["c0", "c0", "c19"], 40)];
  it("does not fail, keeps the total and says the method", () => {
    const r = attribute(js);
    const sum = Object.values(r.methods.shapley).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(200);
    expect(r.shapleyMethod).toContain("equal split");
    expect(r.methods.shapley.c0).toBeCloseTo(100 / 10 + 40 / 2);
  });
  it("gives the figures the coalition sum gives on 14 channels", () => {
    const few = [j(names(5), 100), j(names(14).slice(3), 60),
      j(["c0", "c13"], 40)];
    const whole = shapley(few);
    const split = shapley([...few, j([...names(15)], 0)]);
    for (const c of names(14)) expect(split[c]).toBeCloseTo(whole[c]!);
  });
  it("names the full sum when it was used", () => {
    expect(attribute([j(["a", "b"])]).shapleyMethod).toContain("coalition");
  });
});
