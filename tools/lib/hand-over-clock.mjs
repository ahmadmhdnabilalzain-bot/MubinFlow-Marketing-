// The website order's clock and the hand-overs the manager ruled on: no
// one runs `hand-overs` for them, so each look of the clock does, for
// those talks alone. The talk counts its own tries; once they are used
// nothing more is asked and the Account Manager is told (LEDGER 4rd). A
// website document is not here: it is made again (lib/site-stale.mjs).
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { runHandOvers } from './hand-over.mjs';
import { fileHeld, rowsOff } from './held-file.mjs';
import { SITE_DOCS } from './site-stale.mjs';
import { failedTries, held } from './talk-ruling.mjs';
import { wasRuled } from './talk-seats.mjs';
import { unsettled } from './talks.mjs';

const artifactOf = (t) => /^hand-over\/(.+)@\d+>/.exec(t.id)?.[1];

/** The talks this clock looks after. */
const mine = (order) => (order.talks ?? []).filter((t) => {
  const artifact = artifactOf(t);
  return artifact && !SITE_DOCS.includes(artifact);
});

const ruledOpen = (file) => mine(readOrderFile(file)).filter((t) =>
  wasRuled(t) && t.stands === false && !t.acted);

/** A talk released and since delivered holds nothing: its row goes. */
function clearRows(file) {
  const order = readOrderFile(file);
  // a row goes only when its talk is settled and acted on
  const free = mine(order).filter((t) => !held(t) && !unsettled(t))
    .map((t) => t.id);
  if (rowsOff(order, free)) writeOrderFile(file, order);
}

/** `deps` as runHandOvers takes them; `job` is the order's job number. */
export async function clockHandOvers(file, job, deps = {}) {
  const due = ruledOpen(file).filter((t) => !held(t));
  if (due.length) {
    await runHandOvers(file, { 'job-number': job },
      { ...deps, only: new Set(due.map((t) => t.id)) })
      .catch((e) => console.log(`HAND-OVERS ${e.message}`));
  }
  clearRows(file);
  for (const t of ruledOpen(file).filter(held)) {
    fileHeld(file, { order: job, matter: t.id, seat: t.to,
      why: `hand-over: ${t.to} has not met the ruling on talk ${t.id}: ${
        failedTries(t)}` });
  }
}
