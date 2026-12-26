// The website order's clock and the open hand-overs: no one runs
// `hand-overs` for them, so each look of the clock does, for those due.
// The talk counts its own tries; a held one tells the Account Manager
// (LEDGER 4rd). A website document is not here: it is made again
// (lib/site-stale.mjs).
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { followRows } from './hand-over-heard.mjs';
import { unfiled } from './hand-over-round.mjs';
import { handOvers, runHandOvers } from './hand-over.mjs';
import { SITE_DOCS } from './site-stale.mjs';
import { due } from './talk-due.mjs';
import { PRODUCER } from './site-doc-frame.mjs';
import { held } from './talk-ruling.mjs';
import { wasRuled } from './talk-seats.mjs';
import { unsettled } from './talks.mjs';

const artifactOf = (t) => /^hand-over\/(.+)@\d+>/.exec(t.id)?.[1];

/** The talks this clock looks after. */
const mine = (order) => (order.talks ?? []).filter((t) => {
  const artifact = artifactOf(t);
  return artifact && !SITE_DOCS.includes(artifact);
});

/** The open hand-overs this look asks for: a ruled one with a try left,
 * one whose silent seat is due again, and a filed round not yet asked. */
function dueNow(file, at) {
  const order = readOrderFile(file);
  const open = mine(order).filter((t) => unsettled(t));
  const ids = open.filter((t) => due(t, at)
    || (wasRuled(t) && t.stands === false && !t.acted && !held(t)))
    .map((t) => t.id);
  const lost = (order.talks ?? []).filter((t) => {
    const artifact = /^hand-over\/(.+)@\d+>/.exec(t.id)?.[1];
    return artifact && !PRODUCER[artifact] && !SITE_DOCS.includes(artifact)
      && unfiled(order, t);
  }).map((t) => t.id);
  const redone = new Set((order.records ?? [])
    .filter((r) => r.kind === 'make' && r.reworked).map((r) => r.artifact));
  const had = new Set((order.talks ?? []).map((t) => t.id));
  return [...ids, ...lost, ...handOvers(order)
    .filter((h) => redone.has(h.artifact) && !SITE_DOCS.includes(h.artifact))
    .map((h) => `hand-over/${h.artifact}@${h.version}>${h.reader}`)
    .filter((id) => !had.has(id))];
}

/** `deps` as runHandOvers takes them; `job` is the order's job number. */
export async function clockHandOvers(file, job, deps = {}) {
  const ids = dueNow(file, new Date().toISOString());
  if (ids.length) {
    await runHandOvers(file, { 'job-number': job },
      { ...deps, only: new Set(ids) })
      .catch((e) => console.log(`HAND-OVERS ${e.message}`));
  }
  const order = readOrderFile(file);
  if (followRows(order, job)) writeOrderFile(file, order);
}
