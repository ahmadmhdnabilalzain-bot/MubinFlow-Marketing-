// Checks a production budget the way a senior estimator would.
// Pure functions; run: node budget-check.mjs budget.json
import { readFileSync } from "node:fs";

// Contingency floors by how uncertain the scope is [judgment].
export const FLOOR = { known: 0.05, mixed: 0.1, open: 0.15 };

// Agency commission is a share of GROSS, so gross = net / (1 - rate).
export function grossFromNet(net, rate = 0.15) {
  return Math.round((net / (1 - rate)) * 100) / 100;
}

const day = (s) => Date.parse(`${s}T00:00:00Z`);

export function checkBudget(b, today) {
  const out = [];
  const cost = b.lines.reduce((s, l) => s + l.amount, 0);
  const floor = FLOOR[b.scope];
  if (floor === undefined) out.push("scope must be known, mixed or open");
  else if (b.contingency / cost < floor) {
    out.push(`contingency under ${floor * 100}% of cost for ${b.scope}`);
  }
  for (const l of b.lines) {
    if (l.supplier && !l.quoteDate) out.push(`${l.name}: quote undated`);
    if (l.quoteDate && l.validDays !== undefined) {
      const end = day(l.quoteDate) + l.validDays * 864e5;
      if (end < today) out.push(`${l.name}: quote lapsed`);
    }
    if (l.usage && !l.usage.end) out.push(`${l.name}: usage has no end`);
    if (l.usage && l.usage.end && day(l.usage.end) < today) {
      out.push(`${l.name}: usage ended`);
    }
    if (l.usage && !l.usage.territory) {
      out.push(`${l.name}: usage has no territory`);
    }
  }
  return out;
}

if (process.argv[2]) {
  const b = JSON.parse(readFileSync(process.argv[2], "utf8"));
  const f = checkBudget(b, Date.now());
  console.log(f.length ? f.join("\n") : "budget ok");
  process.exitCode = f.length ? 1 : 0;
}
