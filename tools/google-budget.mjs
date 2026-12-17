// LEDGER 4mv: `node tools/google-budget.mjs [provider]` prints the
// shared budget, what is spent since its start (per job) and what is
// left. Roots: MF_JOBS_ROOT, MF_BUDGET_ROOTS, the registry.
import path from "node:path";
import {
  budgetLeft, budgetOf, knownRoots, spendByJob,
} from "./lib/provider-budget.mjs";

const provider = process.argv[2] ?? "google";
const b = budgetOf(provider);
if (!b) {
  console.log(`no budget is set for ${provider}`);
  process.exit(0);
}
const rows = spendByJob(provider, b, knownRoots());
console.log(`${provider} budget: USD ${b.usd} from ${b.from}`
  + ` for ${b.for}`);
for (const r of rows) {
  console.log(`  ${path.relative(process.cwd(), r.dir)}: USD `
    + r.usd.toFixed(4));
}
const s = budgetLeft(provider);
console.log(`spent since ${b.from}: USD ${s.spent.toFixed(4)}`);
console.log(`left: USD ${s.left.toFixed(4)}`);
