// One line a kind: ruled "does not stand", both confirm, the maker will not
// act, and the run is made three times more. Stand-ins, USD 0. Wanted: one
// talk, one ruling, one row, nothing bought again.
//   node tools/talk-wont.mjs [kind ...]
import os from 'node:os';
import { pool } from './lib/talk-pool.mjs';
import { planted, rows } from './lib/talk-rows.mjs';

const kinds = process.argv.length > 2 ? process.argv.slice(2)
  : [...new Set([...rows(), 'hand-over'])];
process.env.TALK_CAP ??= '900';
const run = pool(Number(process.env.TALK_JOBS ?? os.availableParallelism()));

const d = (a, b) => ['calls', 'rulings', 'talks', 'rows']
  .map((k) => b[k] - a[k]);

function line(id, r) {
  if (r.looped) return `${id} | never ends (${r.calls} calls)`;
  if (!r.wont) return `${id} | no rerun: ${r.error ?? 'probe has none'}`;
  if (!r.ruled) return `${id} | no ruling reached`;
  const [before, first, , , last] = r.wont;
  return [id, d(before, first).join('/'), d(first, last).join('/')]
    .join(' | ');
}

const out = await Promise.all(kinds.map((id) => run(async () => line(id,
  await planted(id, 'wont')))));
console.log('kind | run 1 calls/rulings/talks/rows | reruns 2-4 same');
console.log(out.join('\n'));
