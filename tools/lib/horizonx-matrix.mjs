// LEDGER 4nl: the HorizonX blueprint's scorecard held in code. Returns
// the faults; none means it holds. A row, score or gate needs a holder
// of ours (a file that exists) or a gap with a reason and a unit.
import fs from 'node:fs';
import path from 'node:path';

export const ROWS = 13;
export const SCORES = 12;
export const GATES = ['broken-build', 'broken-route',
  'dead-primary-action', 'severe-accessibility-fault', 'exposed-secret',
  'unverified-integration'];

function itemFaults(kind, x, root) {
  const bad = [];
  for (const f of x.ours ?? []) {
    if (!fs.existsSync(path.join(root, f))) {
      bad.push(`${kind} ${x.id}: holder ${f} is gone`);
    }
  }
  const g = x.gap;
  if (g && !(g.reason?.length && /^[a-z][a-z0-9-]+$/.test(g.unit ?? ''))) {
    bad.push(`${kind} ${x.id}: a gap needs a reason and a unit`);
  }
  if (!(x.ours?.length) && !g) {
    bad.push(`${kind} ${x.id}: no holder and no gap`);
  }
  return bad;
}

export function checkHorizonx(m, root) {
  const bad = [];
  if (m.rows.length !== ROWS) bad.push(`rows: ${ROWS} wanted`);
  if (m.scores.length !== SCORES) bad.push(`scores: ${SCORES} wanted`);
  for (const g of GATES) {
    if (!m.gates.some((x) => x.id === g)) bad.push(`gate ${g} is missing`);
  }
  for (const [k, list] of [['row', m.rows], ['score', m.scores],
    ['gate', m.gates]]) {
    for (const x of list) bad.push(...itemFaults(k, x, root));
  }
  return bad;
}
