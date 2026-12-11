import { describe, expect, it } from "vitest";
import { makePanel } from "./kit";
import { matchMarkets, readout, minimumDetectableLift, powerCurve,
  scoreDesign } from "../src";

const base = { days: 150, markets: 9, start: 120, treated: ["M3"] };

describe("matched markets", () => {
  it("finds the control that mirrors a planted twin", () => {
    const panel = makePanel({ ...base, seed: 1, lift: 0 });
    const twin = (panel.markets.M3 as number[]).map((v, i) =>
      v * (1 + 0.005 * Math.sin(i)));
    panel.markets.TWIN = twin;
    const d = scoreDesign(panel, ["M3"], ["M1", "M5", "TWIN"], 120);
    expect(d.weights.TWIN).toBeGreaterThan(0.2);
    expect(d.fitError).toBeLessThan(0.03);
  });

  it("ranks a market that tracks others above an odd one", () => {
    const panel = makePanel({ ...base, seed: 2, lift: 0 });
    panel.markets.ODD = Array.from({ length: 150 }, (_, i) =>
      300 + 120 * Math.sin(i / 3.1) + (i % 5) * 40);
    const ranked = matchMarkets(panel, 120, { top: 20 });
    expect(ranked.at(-1)?.treated).toEqual(["ODD"]);
    expect(ranked[0]?.fitError).toBeLessThan(0.06);
  });

  it("warns when a test emirate leaks into a heavy control", () => {
    const panel = makePanel({ ...base, seed: 3, lift: 0 });
    panel.markets["AE-DU"] = panel.markets.M3 as number[];
    panel.markets["AE-SH"] = (panel.markets.M3 as number[]).slice();
    const d = scoreDesign(panel, ["AE-DU"], ["AE-SH", "M1"], 120);
    expect(d.warnings.join(" ")).toMatch(/share daily travellers/);
  });

  it("scores groups of markets treated together", () => {
    const panel = makePanel({ ...base, seed: 4, lift: 0 });
    const out = matchMarkets(panel, 120, { size: 2, top: 3 });
    expect(out).toHaveLength(3);
    expect(out[0]?.treated).toHaveLength(2);
  });
});

describe("readout with a planted effect", () => {
  it("recovers a 10 per cent lift inside its interval", () => {
    const panel = makePanel({ ...base, seed: 5, lift: 0.1 });
    const controls = ["M0", "M1", "M2", "M4", "M5", "M6", "M7", "M8"];
    const r = readout({ panel, treated: ["M3"], controls, start: 120 });
    expect(r.lift).toBeGreaterThan(0.07);
    expect(r.lift).toBeLessThan(0.13);
    expect(r.liftInterval.low).toBeLessThan(0.1);
    expect(r.liftInterval.high).toBeGreaterThan(0.1);
    expect(r.verdict).toBe("lift");
  });

  it("finds nothing when nothing was planted", () => {
    const panel = makePanel({ ...base, seed: 6, lift: 0 });
    const controls = ["M0", "M1", "M2", "M4", "M5", "M6", "M7", "M8"];
    const r = readout({ panel, treated: ["M3"], controls, start: 120 });
    expect(r.liftInterval.low).toBeLessThan(0);
    expect(r.liftInterval.high).toBeGreaterThan(0);
    expect(r.verdict).toBe("no-clear-lift");
  });

  it("covers the truth in most of 40 repeated tests", () => {
    let hit = 0;
    const controls = ["M0", "M1", "M2", "M4", "M5", "M6", "M7", "M8"];
    for (let s = 0; s < 40; s++) {
      const panel = makePanel({ ...base, seed: 100 + s, lift: 0.08 });
      const r = readout({ panel, treated: ["M3"], controls, start: 120 });
      if (r.liftInterval.low <= 0.08 && 0.08 <= r.liftInterval.high) hit++;
    }
    expect(hit).toBeGreaterThanOrEqual(34);
  });

  it("turns the lift into a return on spend", () => {
    const panel = makePanel({ ...base, seed: 7, lift: 0.1 });
    const controls = ["M0", "M1", "M2", "M4", "M5", "M6", "M7", "M8"];
    const r = readout({ panel, treated: ["M3"], controls, start: 120,
      spend: 5000 });
    expect(r.iroas).toBeCloseTo(r.incremental / 5000, 6);
    expect(r.iroasInterval?.low).toBeLessThan(r.iroas as number);
  });

  it("says too noisy when the history is short", () => {
    const panel = makePanel({ ...base, days: 50, start: 40, seed: 8,
      lift: 0.1 });
    const r = readout({ panel, treated: ["M3"],
      controls: ["M0", "M1", "M2"], start: 40 });
    expect(r.verdict).toBe("too-noisy");
  });
});

describe("power", () => {
  const controls = ["M0", "M1", "M2", "M4", "M5", "M6", "M7", "M8"];
  const panel = makePanel({ ...base, days: 120, seed: 9, lift: 0 });
  const inp = { panel, treated: ["M3"], controls, end: 120,
    durationDays: 21, budget: 8000 };

  it("gives a positive minimum lift and the spend it implies", () => {
    const r = minimumDetectableLift(inp);
    expect(r.minimumDetectableLift).toBeGreaterThan(0);
    expect(r.minimumDetectableLift).toBeLessThan(0.2);
    expect(r.requiredIroas).toBeCloseTo(
      r.minimumDetectableIncrement / 8000, 6);
  });

  it("needs a smaller return when the budget is bigger", () => {
    const a = minimumDetectableLift(inp);
    const b = minimumDetectableLift({ ...inp, budget: 16000 });
    expect(b.requiredIroas).toBeCloseTo(a.requiredIroas / 2, 6);
    expect(b.minimumDetectableLift).toBeCloseTo(a.minimumDetectableLift, 9);
  });

  it("flags an expected return that is too small to see", () => {
    const r = minimumDetectableLift({ ...inp, assumedIroas: 0.01 });
    expect(r.enoughPower).toBe(false);
    const big = minimumDetectableLift({ ...inp, assumedIroas: 50 });
    expect(big.enoughPower).toBe(true);
  });

  it("detects an effect at twice the minimum most of the time", () => {
    const mdl = minimumDetectableLift(inp).minimumDetectableLift;
    let seen = 0;
    for (let s = 0; s < 30; s++) {
      const p = makePanel({ ...base, days: 141, start: 120, seed: 300 + s,
        lift: 2 * mdl });
      const r = readout({ panel: p, treated: ["M3"], controls, start: 120 });
      if (r.verdict === "lift") seen++;
    }
    expect(seen).toBeGreaterThanOrEqual(24);
  });

  it("says so when there is too little history", () => {
    const short = makePanel({ ...base, days: 30, seed: 10, lift: 0 });
    const r = minimumDetectableLift({ ...inp, panel: short, end: 30 });
    expect(r.note).toMatch(/too little history/);
    expect(r.enoughPower).toBeNull();
  });

  it("tabulates several durations", () => {
    const rows = powerCurve(inp, [14, 21, 28]);
    expect(rows.map((r) => r.durationDays)).toEqual([14, 21, 28]);
  });
});
