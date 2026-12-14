// Acceptance plan arithmetic. Usage:
//   node oc-plan.mjs --lot 500 --n 50 --c 1 [--aql 0.01] [--lq 0.08]
//   node oc-plan.mjs --lot 500 --find --aql 0.01 --lq 0.08
// Exact hypergeometric chance a lot with share p of faulty items is
// accepted by a single plan (n, c): accept when faults found <= c.
import { pathToFileURL } from "node:url";

function logC(n, k) {
  let s = 0;
  for (let i = 1; i <= k; i++) s += Math.log((n - k + i) / i);
  return s;
}

export function accept(lot, n, c, p) {
  if (n > lot || n < 1 || c < 0) throw new Error("bad plan");
  const bad = Math.round(p * lot);
  const total = logC(lot, n);
  let pa = 0;
  for (let d = 0; d <= Math.min(c, bad, n); d++) {
    if (n - d > lot - bad) continue;
    pa += Math.exp(logC(bad, d) + logC(lot - bad, n - d) - total);
  }
  return Math.min(1, pa);
}

// Smallest n (then smallest c) with Pa(aql) >= 1-alpha and Pa(lq) <= beta.
export function findPlan(lot, aql, lq, alpha = 0.05, beta = 0.1) {
  if (!(aql < lq)) throw new Error("aql must be below lq");
  for (let n = 1; n <= lot; n++) {
    for (let c = 0; c <= n; c++) {
      if (accept(lot, n, c, aql) >= 1 - alpha &&
        accept(lot, n, c, lq) <= beta) return { n, c };
    }
  }
  return null;
}

export function curve(lot, n, c, shares) {
  return shares.map((p) => ({ p, pa: accept(lot, n, c, p) }));
}

function arg(a, k) {
  const i = a.indexOf(`--${k}`);
  return i < 0 ? undefined : Number(a[i + 1]);
}

const main = process.argv[1] && pathToFileURL(process.argv[1]).href;
if (import.meta.url === main) {
  const a = process.argv.slice(2);
  const lot = arg(a, "lot");
  const aql = arg(a, "aql");
  const lq = arg(a, "lq");
  let n = arg(a, "n");
  let c = arg(a, "c");
  if (a.includes("--find")) {
    const plan = findPlan(lot, aql, lq);
    if (!plan) { console.log("no plan: inspect every item"); process.exit(0); }
    ({ n, c } = plan);
    console.log(`plan n=${n} c=${c}`);
  }
  const grid = [0.005, 0.01, 0.02, 0.03, 0.05, 0.08, 0.1, 0.15, 0.2];
  for (const r of curve(lot, n, c, grid)) {
    console.log(`p=${r.p} accept=${r.pa.toFixed(3)}`);
  }
}
