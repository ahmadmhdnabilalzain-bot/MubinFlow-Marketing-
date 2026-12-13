// End to end: runs the real job. Needs the Python packages in
// py/requirements.txt; set CLV_PYTHON to that interpreter.
import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { ClvError, pythonPath, runClv } from "../src";

const py = pythonPath();
const ready = spawnSync(py, ["-c", "import pymc_marketing"]).status === 0;
const live = ready ? it : it.skip;

function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
}

function orders(customers: number, weeks: number) {
  const u = rng(7);
  const rows: { customerId: string; date: string; amount: number }[] = [];
  for (let i = 0; i < customers; i++) {
    const rate = 0.02 + 0.2 * u() ** 2;
    let t = u() * weeks / 2;
    while (t < weeks) {
      const day = new Date(Date.UTC(2025, 0, 6) + t * 7 * 864e5);
      rows.push({ customerId: `c${i}`,
        date: day.toISOString().slice(0, 10), amount: 60 + 80 * u() });
      if (u() < 0.15) break;
      t -= Math.log(1 - u()) / rate;
    }
  }
  return rows;
}

describe("clv job", () => {
  live("returns a checked result and flags a short history", async () => {
    const out = await runClv({ transactions: orders(150, 20),
      horizonDays: 90 }, { fast: true });
    expect(out.customers.length).toBe(out.history.customers);
    expect(out.trust.level).toBe("do_not_trust");
    expect(out.totals.clv.lo).toBeLessThan(out.totals.clv.hi);
  });

  live("refuses a handful of customers", async () => {
    await expect(runClv({ transactions: orders(5, 30) }, { fast: true }))
      .rejects.toBeInstanceOf(ClvError);
  });
});
