// End to end: runs the real job. Needs the Python packages in
// py/requirements.txt; set MIX_MODEL_PYTHON to that interpreter.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { MixError, pythonPath, runMixModel } from "../src";

const py = pythonPath();
const ready = spawnSync(py, ["-c", "import pymc_marketing"]).status === 0;
const live = ready ? it : it.skip;

const L = 8;
const TRUE = { meta: { a: 0.5, lam: 3, beta: 4000 },
  google: { a: 0.3, lam: 2, beta: 2500 } };

function series(seed: number, mean: number, n: number): number[] {
  let s = seed;
  return Array.from({ length: n }, (_, i) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return mean * (0.4 + 1.2 * (s / 2147483648)
      + 0.3 * Math.sin(i / 5));
  });
}

function effect(x: number[], p: { a: number; lam: number; beta: number }) {
  const max = Math.max(...x);
  const w = Array.from({ length: L }, (_, l) => p.a ** l);
  const sum = w.reduce((a, b) => a + b, 0);
  return x.map((_, t) => {
    let ad = 0;
    for (let l = 0; l < L && l <= t; l++) {
      ad += (w[l]! / sum) * (x[t - l]! / max);
    }
    return p.beta * Math.tanh(p.lam * ad / 2);
  });
}

function build(n: number) {
  const meta = series(11, 100, n);
  const google = series(29, 150, n);
  const fx = { meta: effect(meta, TRUE.meta),
    google: effect(google, TRUE.google) };
  const days = Array.from({ length: n }, (_, i) =>
    new Date(Date.UTC(2025, 0, 6 + i)).toISOString().slice(0, 10));
  const noise = series(3, 60, n);
  const input = {
    spend: days.flatMap((d, i) => [
      { date: d, network: "meta", spend: meta[i]! },
      { date: d, network: "google", spend: google[i]! }]),
    revenue: days.map((d, i) => ({ date: d,
      revenue: 1000 + fx.meta[i]! + fx.google[i]! + noise[i]! - 60 })),
  };
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  return { input, truth: { meta: sum(fx.meta), google: sum(fx.google) } };
}

describe("mix model job", () => {
  live("recovers planted effects and validates its output", async () => {
    const { input, truth } = build(210);
    const out = await runMixModel(input, { fast: true });
    expect(out.trust.level).toBe("usable");
    for (const c of out.channels) {
      const want = truth[c.channel as "meta" | "google"];
      expect(Math.abs(c.contribution.mean - want) / want).toBeLessThan(0.15);
    }
  }, 300_000);

  live("says plainly when the data is too short", async () => {
    const { input } = build(84);
    const out = await runMixModel(input, { fast: true });
    expect(out.trust.level).toBe("do_not_trust");
    expect(out.trust.reasons.join(" ")).toMatch(/too short/);
  }, 300_000);

  live("refuses under eight weeks", async () => {
    const { input } = build(30);
    await expect(runMixModel(input, { fast: true }))
      .rejects.toBeInstanceOf(MixError);
  }, 120_000);
});
