// The changes a client has asked of their built website, as the order's
// own runner meets them: one that no step has taken by the next tick is
// held with one row to the Account Manager, gone once the round has run.
import { gateRow, closeGateRow } from './gate-row.mjs';
import { openRows } from './held-rows.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { approvalStands } from './build-folder.mjs';

export const askMatter = (round) => `change-ask/${round}`;

/** The round a step is taking: it raises no row of its own. */
const taken = (file, round) => readOrderFile(file).changeRound?.round
  === round;

/** The order's next step where a change waits on a built site, or null. */
export function changeStep(order) {
  const round = order.changeSeen?.[0];
  if (round === undefined || !order.signed?.includes('website-build')
    || approvalStands(order)) return null;
  const cr = order.changeRound?.round === round ? order.changeRound : {};
  if (cr.stopped) return { step: 'change-round', until: FAR, ahead: [] };
  return { step: 'change-round', round: round * 100 + (cr.attempt ?? 1),
    ahead: [] };
}
const FAR = '9999-01-01T00:00:00.000Z';

const raise = (file, job, r) => {
  if (openRows(file, job).some((x) => x.matter === askMatter(r.round))) return;
  gateRow({ file, job, matter: askMatter(r.round), seat: 'account-manager',
    why: `the client asked for a change (round ${r.round}) and no step has `
      + 'taken it up.' });
};

/** `rounds`: the job's `job-adjustment` records; null where they could
 * not be read, and what was seen is kept. */
export function meetChangeAsks(file, job, rounds) {
  if (rounds === null) return;
  const seen = readOrderFile(file).changeSeen ?? [];
  for (const r of rounds) {
    if (r.done) closeGateRow({ file, matter: askMatter(r.round) });
    else if (seen.includes(r.round) && !taken(file, r.round)) {
      raise(file, job, r);
    }
  }
  const open = rounds.filter((r) => !r.done).map((r) => r.round);
  if (JSON.stringify(open) !== JSON.stringify(seen)) {
    writeOrderFile(file, { ...readOrderFile(file), changeSeen: open });
  }
}
