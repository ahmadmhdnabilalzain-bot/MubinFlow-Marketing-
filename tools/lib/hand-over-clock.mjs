// The website order's clock and the hand-overs the manager ruled on: no
// one runs `hand-overs` for them, so each look of the clock does, for
// those talks alone. The talk counts its own tries; once they are used
// nothing more is asked and the Account Manager is told (LEDGER 4rd). A
// website document is not here: it is made again (lib/site-stale.mjs).
import { readOrderFile } from './hand-edit.mjs';
import { runHandOvers } from './hand-over.mjs';
import { fileHeld } from './held-file.mjs';
import { SITE_DOCS } from './site-stale.mjs';
import { failedTries, held } from './talk-ruling.mjs';
import { wasRuled } from './talk-seats.mjs';

const artifactOf = (t) => /^hand-over\/(.+)@\d+>/.exec(t.id)?.[1];

const ruledOpen = (file) => (readOrderFile(file).talks ?? []).filter((t) => {
  const artifact = artifactOf(t);
  return artifact && !SITE_DOCS.includes(artifact) && wasRuled(t)
    && t.stands === false && !t.acted;
});

/** `deps` as runHandOvers takes them; `job` is the order's job number. */
export async function clockHandOvers(file, job, deps = {}) {
  const due = ruledOpen(file).filter((t) => !held(t));
  if (due.length) {
    await runHandOvers(file, { 'job-number': job },
      { ...deps, only: new Set(due.map((t) => t.id)) })
      .catch((e) => console.log(`HAND-OVERS ${e.message}`));
  }
  for (const t of ruledOpen(file).filter(held)) {
    fileHeld(file, { order: job, matter: t.id, seat: t.to,
      why: `hand-over: ${t.to} has not met the ruling on talk ${t.id}: ${
        failedTries(t)}` });
  }
}
