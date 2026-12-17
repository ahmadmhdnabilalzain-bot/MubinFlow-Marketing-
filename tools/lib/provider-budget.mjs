// LEDGER 4mv: one budget a provider's calls share across ALL jobs.
// org/provider-budgets.json holds {"<provider>": {usd, from, for}}.
// Spend is every usage.jsonl line of that provider, on or after
// `from`, in every jobs root this machine has used, held at the same
// worst case as the per-job cap (spentUsd / mayBeCharged).
//
// Limitation (one machine): the roots are MF_JOBS_ROOT of this
// process, MF_BUDGET_ROOTS (a ":" list), and every root a gated call
// ever ran under, remembered in MF_BUDGET_REGISTRY (default
// ~/.mubinflow/budget-roots.json: the repository's files are
// committed, so the running list lives outside it). A jobs folder
// in a root this machine never registered is not seen.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { readUsage, spentUsd } from "./usage.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
export const budgetFile = () => process.env.MF_BUDGET_FILE
  ?? path.join(HERE, "..", "..", "org", "provider-budgets.json");

const registryFile = () => process.env.MF_BUDGET_REGISTRY
  ?? path.join(os.homedir(), ".mubinflow", "budget-roots.json");

/** The budget of a provider: {usd, from, for} or null. */
export function budgetOf(provider) {
  if (!fs.existsSync(budgetFile())) return null;
  return JSON.parse(fs.readFileSync(budgetFile(), "utf8"))[provider]
    ?? null;
}

const readJson = (f, d) => fs.existsSync(f)
  ? JSON.parse(fs.readFileSync(f, "utf8")) : d;

/** Remembers a jobs root for the sum. */
export function registerRoot(root) {
  if (!root || root.startsWith(os.tmpdir())) return;
  const f = registryFile();
  const have = readJson(f, []);
  if (have.includes(root)) return;
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify([...have, root]));
}

/** Every jobs root known to this process. */
export function knownRoots(extra = []) {
  const env = (process.env.MF_BUDGET_ROOTS ?? "").split(":");
  return [...new Set([process.env.MF_JOBS_ROOT, ...env, ...extra,
    ...readJson(registryFile(), [])].filter(Boolean))];
}

/** The job folders (with usage files) under a jobs root. */
export function jobDirs(root) {
  const out = [];
  const list = (d) => fs.existsSync(d) ? fs.readdirSync(d) : [];
  for (const n of list(path.join(root, "internal"))) {
    out.push(path.join(root, "internal", n));
  }
  for (const c of list(path.join(root, "clients"))) {
    const b = path.join(root, "clients", c, "jobs");
    for (const n of list(b)) out.push(path.join(b, n));
  }
  return out;
}

/** Spend of a provider since the budget's `from`: [{dir, usd}]. */
export function spendByJob(provider, budget, roots, dirs = []) {
  const from = Date.parse(budget.from);
  const all = new Set([...roots.flatMap(jobDirs), ...dirs]);
  return [...all].map((dir) => ({ dir, usd: spentUsd(readUsage(dir)
    .filter((l) => l.provider === provider && Date.parse(l.at) >= from)) }))
    .filter((r) => r.usd > 0);
}

/** What is left of a provider's budget, or null when it has none. */
export function budgetLeft(provider, dirs = [], roots = []) {
  const b = budgetOf(provider);
  if (!b) return null;
  const spent = spendByJob(provider, b, knownRoots(roots), dirs)
    .reduce((a, r) => a + r.usd, 0);
  return { budget: b, spent, left: b.usd - spent };
}

/** The refusal's words when `nextUsd` would pass the budget, or null.
 * `dir` is the calling job folder, counted even outside a root;
 * `root` is remembered for later sums. */
export function budgetProblem(provider, nextUsd, dir, root) {
  if (!budgetOf(provider)) return null;
  registerRoot(root);
  const s = budgetLeft(provider, dir ? [dir] : [], root ? [root] : []);
  if (!s || nextUsd <= s.left + 1e-9) return null;
  return `the ${provider} budget of USD ${s.budget.usd} for `
    + `${s.budget.for} is shared by all jobs: USD ${s.spent.toFixed(4)} `
    + `is spent since ${s.budget.from}, USD ${s.left.toFixed(4)} is left, `
    + `and this call may hold up to USD ${nextUsd.toFixed(4)}`;
}
