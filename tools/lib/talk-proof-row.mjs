// The proof table's row of one kind (`talk-table.mjs --json`), from the
// release walk's three runs: whose list holds its row, whether it goes on
// by itself, ends confirmed and buys once, and the walk's own verdict.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { planted } from './talk-rows.mjs';
import { madeAgain } from './talk-unhad-verdict.mjs';
import { ended, walkFault } from './talk-walk-verdict.mjs';

export const WALK_MODES = ['quiet1', 'late1', 'late2'];

/** One run with a team list of its own, its verdict with it. */
export async function walkedRun(id, mode) {
  process.env.MF_JOBS_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'tbl-'));
  // the child takes its environment as it is started, inside this call
  const run = await planted(id, mode);
  return { ...run, fault: walkFault(run, mode) };
}

const where = (run) => {
  if (run.rows0 > 0) return 'order';
  return run.team0 > 0 ? 'team list' : 'none seen';
};

export function proofRow(kind, runs) {
  const all = WALK_MODES.map((m) => runs[m]);
  const stays = all.some((r) => r.end && !r.end.truth.goes);
  const unless = (value) => (stays ? 'held by design' : value);
  return { kind, row: where(runs.quiet1),
    itself: unless(runs.quiet1.self ? 'yes' : 'needs the Manager'),
    ends: unless(all.every(ended) ? 'yes' : 'no'),
    buysOnce: all.every((r) => !(r.remade && madeAgain(r)))
      ? 'yes' : 'release orders more',
    faults: WALK_MODES.filter((m) => runs[m].fault)
      .map((m) => `${m}: ${runs[m].fault.slice(0, 160)}`) };
}
