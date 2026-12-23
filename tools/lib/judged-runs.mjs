// The judged-run list (LEDGER 4wq): org/judged-runs.json names every run
// a judge may take, by order or by scope, with what, why, which rule and
// by whom. The list only refuses: it lifts no hold. The override
// MF_JUDGED_RUNS_FILE is another file to read, for tests. A test that
// reads its own hold file (MF_JUDGING_HOLD_FILE, already a test-only
// way round the hold) and names no list is not asked for one.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..', '..');
const FIELDS = ['what', 'why', 'rule', 'by'];
const text = (v) => typeof v === 'string' && v.trim() !== '';

/** Problems in one entry, in plain words. */
export function entryProblems(e) {
  const out = FIELDS.filter((k) => !text(e?.[k])).map((k) => `no ${k}`);
  if (text(e?.order) === text(e?.scope)) out.push('one of order, scope');
  return out;
}

export function judgedRuns(root = ROOT) {
  const f = process.env.MF_JUDGED_RUNS_FILE
    || path.join(root, 'org', 'judged-runs.json');
  try {
    const list = JSON.parse(fs.readFileSync(f, 'utf8')).runs;
    return Array.isArray(list) ? list : [];
  } catch { return []; }
}

/** Why the run (a scope, else an order) may not be judged, or null. */
export function unlisted(order, scope, root = ROOT) {
  const { MF_JUDGING_HOLD_FILE: hold, MF_JUDGED_RUNS_FILE: own }
    = process.env;
  if (hold && !own) return null;
  const ok = judgedRuns(root).some((e) => entryProblems(e).length === 0
    && (scope ? e.scope === scope : !!order && e.order === order));
  if (ok) return null;
  const run = scope ? `scope ${scope}`
    : order ? `order ${order}` : 'a run with no order';
  return `not on the judged-run list (4wq): ${run}`;
}
