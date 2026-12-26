// Prints the talk table, one line a kind, from planted runs: held, comes
// back by itself, told, and nothing bought on runs 2 and 3. Stand-ins,
// USD 0. Runs are processes of their own, TALK_JOBS at once (the cores);
// TALK_PART=i/n takes the i-th of n parts.
//   node tools/talk-table.mjs [kind ...]
import os from 'node:os';
import { line, MODES } from './lib/talk-table-line.mjs';
import { planted, rows } from './lib/talk-rows.mjs';
import { pool } from './lib/talk-pool.mjs';

// hand-over is listed on the app road since; its tools probe still runs
const all = process.argv.length > 2 ? process.argv.slice(2)
  : [...new Set([...rows(), 'hand-over'])];
const [part, parts] = (process.env.TALK_PART ?? '1/1').split('/')
  .map(Number);
const kinds = all.filter((_, i) => i % parts === part - 1);
// a clock that is not there leaves a quiet row held for good
process.env.TALK_CLOCK ??= '1';
const run = pool(Number(process.env.TALK_JOBS ?? os.availableParallelism()));

const out = await Promise.all(kinds.map(async (id) => line(id,
  Object.fromEntries(await Promise.all(MODES.map(async (mode) => [mode,
    await run(() => planted(id, mode))]))))));
console.log('kind | held | comes back | told | nothing bought runs 2,3');
console.log(out.join('\n'));
