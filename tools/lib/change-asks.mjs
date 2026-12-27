// The changes a client has asked of their built website, as the order's
// own runner meets them: one that no step has taken by the next tick is
// held with one row to the Account Manager, gone once the round has run.
import { gateRow, closeGateRow } from './gate-row.mjs';
import { openRows } from './held-rows.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';

export const askMatter = (round) => `change-ask/${round}`;

const raise = (file, job, r) => {
  if (openRows(file, job).some((x) => x.matter === askMatter(r.round))) return;
  gateRow({ file, job, matter: askMatter(r.round), seat: 'account-manager',
    why: `the client asked for a change (round ${r.round}) and no step has `
      + 'taken it up.' });
};

/** `rounds`: the job's `job-adjustment` records. */
export function meetChangeAsks(file, job, rounds) {
  const seen = readOrderFile(file).changeSeen ?? [];
  for (const r of rounds) {
    if (r.done) closeGateRow({ file, matter: askMatter(r.round) });
    else if (seen.includes(r.round)) raise(file, job, r);
  }
  const open = rounds.filter((r) => !r.done).map((r) => r.round);
  if (JSON.stringify(open) !== JSON.stringify(seen)) {
    writeOrderFile(file, { ...readOrderFile(file), changeSeen: open });
  }
}
