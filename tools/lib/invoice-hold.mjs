// LEDGER 4vt: while the invoice brief carries its HELD line, nothing of
// the invoice template may exist: no internal order, no acceptance
// record. The lead lifts the hold by deleting the line, after the pool
// is declared done.
import fs from 'node:fs';
import path from 'node:path';

export const BRIEF = 'docs/briefs/w-invoice-design.md';
export const HELD = /^HELD \(LEDGER 4vt\)/m;
const TRACES = ['jobs/mubinflow-invoice',
  'org/acceptance/w-invoice-design.json'];

/** Problems of a repository root: empty when the hold is honoured. */
export function holdProblems(root) {
  const brief = path.join(root, BRIEF);
  if (!fs.existsSync(brief)) return [`${BRIEF} is missing`];
  if (!HELD.test(fs.readFileSync(brief, 'utf8'))) return [];
  return TRACES.filter((t) => fs.existsSync(path.join(root, t)))
    .map((t) => `${t} exists while ${BRIEF} is HELD (4vt)`);
}
