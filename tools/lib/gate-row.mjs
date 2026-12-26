// The one row of a gate that stopped work outside a talk engine (LEDGER
// 5ef): on the order it belongs to, else on the list of all jobs. The gate
// files it where it stops and closes it where it goes on; no release by
// words takes it (`gate`): the gate has to pass.
import fs from 'node:fs';
import path from 'node:path';
import { fileHeld, fileHeldIn, rowGone, rowGoneIn } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { teamRoot } from './held-rows.mjs';
import { NO_JOB } from './job-name.mjs';

const onOrder = (file) => Boolean(file) && fs.existsSync(file);

/** Files the row anew, so it says why the gate stands now. */
export function gateRow({ file, job, matter, seat, why }) {
  closeGateRow({ file, matter });
  const row = { ...heldRow({ order: onOrder(file) ? job : NO_JOB, matter,
    seat, why, at: new Date().toISOString() }), gate: true };
  if (onOrder(file)) return fileHeld(file, row);
  const root = teamRoot();
  if (!root) throw new Error(`${matter} is held and tells nobody: ${why}`);
  fs.mkdirSync(root, { recursive: true });
  return fileHeldIn(root, row);
}

export function closeGateRow({ file, matter }) {
  if (onOrder(file)) return rowGone(file, matter);
  const root = teamRoot();
  if (root && fs.existsSync(path.join(root, 'held.json'))) {
    rowGoneIn(root, matter);
  }
}
