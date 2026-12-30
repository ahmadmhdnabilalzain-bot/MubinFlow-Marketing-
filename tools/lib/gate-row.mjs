// The one row of a gate that stopped work outside a talk engine (LEDGER
// 5ef): on the order it belongs to, else on the list of all jobs. The gate
// files it where it stops and closes it where it goes on; no release by
// words takes it (`gate`): the gate has to pass, or the Account Manager
// gives the job up, which approves nothing and is kept on record.
import fs from 'node:fs';
import path from 'node:path';
import { fileHeld, fileHeldIn, rowGone, rowGoneIn } from './held-file.mjs';
import { heldList } from './held-list.mjs';
import { heldRow } from './held-row.mjs';
import { writeAtomic } from './atomic-write.mjs';
import { withFile } from './file-lock.mjs';
import { toolCommand } from './hand-in.mjs';
import { openRows, teamRoot } from './held-rows.mjs';
import { NO_JOB } from './job-name.mjs';

const onOrder = (file) => Boolean(file) && fs.existsSync(file);

/** Files the row anew, so it says why the gate stands now. `clock`: the
 * order's clock runs its step again (order-held.ts). */
export function gateRow({ file, job, matter, seat, why, clock }) {
  closeGateRow({ file, matter });
  const row = { ...heldRow({ order: (onOrder(file) && job) || NO_JOB, matter,
    seat, why: `${why} If the job is given up: ${giveUpCommand(file, matter)
    } #`, clock, at: new Date().toISOString() }), gate: true };
  if (onOrder(file)) return fileHeld(file, row);
  const root = teamRoot();
  if (!root) throw new Error(`${matter} is held and tells nobody: ${why}`);
  fs.mkdirSync(root, { recursive: true });
  return fileHeldIn(root, row);
}

/** `held`: the order a caller keeps in memory and writes later. */
export function closeGateRow({ file, matter, held }) {
  if (onOrder(file)) return rowGone(file, matter, held);
  const root = teamRoot();
  if (root && fs.existsSync(path.join(root, 'held.json'))) {
    rowGoneIn(root, matter);
  }
}

const giveUpCommand = (file, matter) => toolCommand(['tools/gate-give-up.mjs',
  matter, ...(onOrder(file) ? ['--order', path.resolve(file)] : []),
  '--words', '<why>']);

/** Closes the gate row `matter` of a job that is given up, with who and
 * why kept beside the list it stood on; false where no such row is. It
 * approves nothing: a later run asks the gate again. */
export function giveUpGate({ file, matter, by, why }) {
  const dir = onOrder(file) ? path.dirname(file) : teamRoot();
  const rows = onOrder(file) ? openRows(file)
    : heldList(path.join(dir, 'held.json')) ?? [];
  // an order's own give-up touches no row of the list of all jobs
  if (!rows.some((r) => r.matter === matter && r.gate && !r.team)) {
    return false;
  }
  const record = path.join(dir, 'given-up.json');
  withFile(record, () => {
    const had = fs.existsSync(record)
      ? JSON.parse(fs.readFileSync(record, 'utf8')) : [];
    writeAtomic(record, `${JSON.stringify([...had, { matter, by, why,
      at: new Date().toISOString() }], null, 1)}\n`);
  });
  closeGateRow({ file, matter });
  return true;
}
