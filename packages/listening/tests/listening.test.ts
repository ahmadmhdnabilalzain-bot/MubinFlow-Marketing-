import { describe, expect, it } from "vitest";
import { cohenKappa, compareVoice, describe as say, shareOfVoice,
  testQuery, testSentiment, wilson } from "../src";
import { BASE, EXAMPLE, hits, posts } from "./kit";

describe("statistics", () => {
  it("gives the pack's interval for 80 of 100", () => {
    const w = wilson(80, 100);
    expect(w.low).toBeCloseTo(0.711, 2);
    expect(w.high).toBeCloseTo(0.867, 2);
  });
  it("computes kappa: full, none and a known case", () => {
    expect(cohenKappa(["a", "b"], ["a", "b"])).toBe(1);
    expect(cohenKappa(["a", "a", "b", "b"], ["a", "b", "a", "b"]))
      .toBe(0);
    const a = [...Array(20).fill("y"), ...Array(5).fill("y"),
      ...Array(10).fill("n"), ...Array(15).fill("n")];
    const b = [...Array(20).fill("y"), ...Array(5).fill("n"),
      ...Array(10).fill("y"), ...Array(15).fill("n")];
    expect(cohenKappa(a, b)).toBeCloseTo(0.4, 5);
  });
});

describe("the query tester", () => {
  it("passes at 80 of 100 and shows the interval and the base", () => {
    const t = testQuery(hits(85), BASE);
    expect(t.verdict).toBe("pass");
    expect(t.precision?.value).toBe(0.85);
    expect(t.precision?.base.n).toBe(100);
    expect(t.precision?.base.queryVersion).toBe("q3");
    expect(t.interval?.low).toBeLessThan(0.85);
  });
  it("asks for a re-test under the line", () => {
    const t = testQuery(hits(70), BASE);
    expect(t.verdict).toBe("retest");
    expect(t.reasons.join(" ")).toMatch(/noise patterns/);
  });
  it("flags a result near the line", () => {
    expect(testQuery(hits(80), BASE).nearLine).toBe(true);
  });
  it("refuses a sample that is not 100, or has no base", () => {
    expect(testQuery(hits(80).slice(0, 99), BASE).verdict)
      .toBe("refused");
    expect(testQuery(hits(80), { ...BASE, queryVersion: "" }).verdict)
      .toBe("refused");
  });
  it("does not pass a one-draw sample", () => {
    const one = hits(95).map((h) => ({ ...h, draw: "newest" as const }));
    const t = testQuery(one, BASE);
    expect(t.verdict).toBe("retest");
    expect(t.reasons.join(" ")).toMatch(/one draw/);
  });
  it("refuses a duplicated hit", () => {
    const h = hits(90);
    h[1] = { ...h[0]! };
    expect(testQuery(h, BASE).verdict).toBe("refused");
  });
});

describe("the sentiment test", () => {
  it("reproduces the pack's worked example: conditional", () => {
    const t = testSentiment(posts(EXAMPLE), BASE);
    expect(t.confusion).toEqual([[44, 4, 12], [6, 36, 13], [10, 9, 66]]);
    expect(t.accuracy?.value).toBe(0.73);
    expect(t.accuracy?.base.n).toBe(200);
    expect(t.perClass.negative.recall).toBe(0.6545);
    expect(t.macroF1).toBeCloseTo(0.73, 1);
    expect(t.kappa).toBe(1);
    expect(t.verdict).toBe("conditional");
  });
  it("passes a strong tool", () => {
    const t = testSentiment(posts([["positive", "positive", 55],
      ["positive", "neutral", 5], ["negative", "negative", 50],
      ["negative", "neutral", 5], ["neutral", "neutral", 75],
      ["neutral", "positive", 10]]), BASE);
    expect(t.verdict).toBe("pass");
  });
  it("fails when negatives are missed", () => {
    const t = testSentiment(posts([["positive", "positive", 70],
      ["negative", "negative", 20], ["negative", "neutral", 40],
      ["neutral", "neutral", 70]]), BASE);
    expect(t.verdict).toBe("fail");
  });
  it("refuses under kappa 0.60 and says why", () => {
    const p = posts(EXAMPLE).map((x, i) => i % 2 ? { ...x,
      labellerB: "neutral" as const } : x);
    const t = testSentiment(p, BASE);
    expect(t.verdict).toBe("refused");
    expect(t.kappa).toBeLessThan(0.6);
    expect(t.reasons[0]).toMatch(/kappa/);
  });
  it("refuses a wrong size and counts unclear apart", () => {
    expect(testSentiment(posts(EXAMPLE).slice(1), BASE).verdict)
      .toBe("refused");
    const p = posts(EXAMPLE);
    p[0] = { ...p[0]!, labellerA: "unclear", labellerB: "unclear",
      reference: "unclear" };
    p[1] = { ...p[1]!, tool: null };
    const t = testSentiment(p, BASE);
    expect(t.unclearReference).toBe(1);
    expect(t.toolGaveNoLabel).toBe(1);
    expect(t.accuracy?.base.n).toBe(198);
  });
  it("names a weak stratum of 30 or more posts", () => {
    const good = posts([["positive", "positive", 60],
      ["negative", "negative", 50], ["neutral", "neutral", 60]], "msa");
    const bad = posts([["positive", "neutral", 18],
      ["negative", "negative", 10], ["neutral", "neutral", 2]], "dialect");
    const t = testSentiment([...good, ...bad], BASE);
    expect(t.strata.dialect?.n).toBe(30);
    expect(t.strata.dialect?.accuracy).toBeLessThan(0.6);
    expect(t.verdict).toBe("conditional");
    expect(t.reasons.join(" ")).toMatch(/dialect/);
  });
});

describe("share of voice", () => {
  const c = (brand: string, originals: number, queryTested = true) =>
    ({ brand, originals, reposts: 5, queryTested });
  it("shows the base on every share", () => {
    const s = shareOfVoice([c("a", 60), c("b", 40)], BASE);
    expect(s.rows.map((r) => r.share.value)).toEqual([0.6, 0.4]);
    expect(s.rows.every((r) => r.share.base.n === 100)).toBe(true);
    expect(say(s.rows[0]!.share, "share")).toMatch(/60.0% of 100 \(query q3/);
  });
  it("refuses an untested rival query", () => {
    const s = shareOfVoice([c("a", 60), c("b", 40, false)], BASE);
    expect(s.ok).toBe(false);
    expect(s.reasons[0]).toMatch(/untested query for b/);
  });
  it("refuses one brand, zero mentions and a bad base", () => {
    expect(shareOfVoice([c("a", 5)], BASE).ok).toBe(false);
    expect(shareOfVoice([c("a", 0), c("b", 0)], BASE).ok).toBe(false);
    expect(shareOfVoice([c("a", 1), c("b", 1)],
      { ...BASE, source: "" }).ok).toBe(false);
  });
  it("calls a small move noise and refuses mixed versions", () => {
    const x = shareOfVoice([c("a", 60), c("b", 40)], BASE);
    const y = shareOfVoice([c("a", 62), c("b", 38)], BASE);
    expect(compareVoice(x, y).moves[0]).toEqual({ brand: "a",
      points: 2, verdict: "noise" });
    const z = shareOfVoice([c("a", 70), c("b", 30)], BASE);
    expect(compareVoice(x, z).moves[0]?.verdict).toBe("moved");
    const v = shareOfVoice([c("a", 70), c("b", 30)],
      { ...BASE, queryVersion: "q4" });
    expect(compareVoice(x, v).reasons[0]).toMatch(/not comparable/);
  });
});
