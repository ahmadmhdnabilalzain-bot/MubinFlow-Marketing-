// Prints the talk table, one line a kind, from planted runs: held, comes
// back by itself, told, and nothing bought on runs 2 and 3. Stand-ins,
// USD 0. Runs are processes of their own, TALK_JOBS at once (the cores);
// TALK_PART=i/n takes the i-th of n parts.
//   node tools/talk-table.mjs [--json] [kind ...]
// --json: the proof table instead, from the release walk's plants; exit 1
// where a kind fails the walk.
import os from 'node:os';
import { line, MODES } from './lib/talk-table-line.mjs';
import { planted, rows } from './lib/talk-rows.mjs';
import { pool } from './lib/talk-pool.mjs';
import { proofRow, WALK_MODES, walkedRun }
  from './lib/talk-proof-row.mjs';

const json = process.argv.includes('--json');
const asked = process.argv.slice(2).filter((a) => a !== '--json');
// hand-over is listed on the app road since; its tools probe still runs
const all = asked.length ? asked
  : [...new Set([...rows(), 'hand-over'])];
const [part, parts] = (process.env.TALK_PART ?? '1/1').split('/')
  .map(Number);
const kinds = all.filter((_, i) => i % parts === part - 1);
// a clock that is not there leaves a quiet row held for good
process.env.TALK_CLOCK ??= '1';
const run = pool(Number(process.env.TALK_JOBS ?? os.availableParallelism()));

/** Every kind's runs under `modes`, as `line(kind, runs)` reads them. */
const each = (modes, one, read) => Promise.all(kinds.map(async (id) => read(
  id, Object.fromEntries(await Promise.all(modes.map(async (mode) => [mode,
    await run(() => one(id, mode))]))))));

if (json) {
  const rowsOut = await each(WALK_MODES, walkedRun, proofRow);
  console.log(JSON.stringify(rowsOut, null, 1));
  process.exitCode = rowsOut.some((r) => r.faults.length) ? 1 : 0;
} else {
  console.log('kind | held | comes back | told | nothing bought runs 2,3');
  console.log((await each(MODES, planted, line)).join('\n'));
}
