// A council is run again once an amendment it has not seen is on the
// order (LEDGER 4py, 4qn): the vision changed, so the five concepts
// are made again from it. The old council record, and what was made
// from it (concept, preview), are kept in the order's `superseded`
// folder and logged in `remakes`; nothing is deleted. Pure but for the
// folder it writes to, and only when asked to `keep`.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';

const FROM_COUNCIL = ['council-record', 'website-concept',
  'concept-preview'];
const list = (v) => (Array.isArray(v) ? v : []);

/** True when the order holds a council record and an amendment that
 * the council has not seen (`councilAmendments`, else none seen). */
export function councilStale(order) {
  return list(order.records).some((r) => r.artifact === 'council-record')
    && list(order.amendments).length > (order.councilAmendments ?? 0);
}

/** The order without the council and what was made from it; the
 * removed entries are logged in `remakes`, the old documents named. */
export function withoutCouncil(order, at = new Date().toISOString()) {
  const out = { ...order };
  const gone = list(order.records).filter((r) =>
    FROM_COUNCIL.includes(r.artifact));
  out.records = list(order.records).filter((r) =>
    !FROM_COUNCIL.includes(r.artifact));
  out.awaiting = list(order.awaiting).filter((a) =>
    !FROM_COUNCIL.includes(a.artifact));
  out.signed = list(order.signed).filter((a) => !FROM_COUNCIL.includes(a));
  delete out.councilRun;
  out.ownerGo = false;
  out.remakes = [...list(order.remakes), ...FROM_COUNCIL.filter((a) =>
    gone.some((r) => r.artifact === a)).map((artifact) => ({ at, artifact,
    why: 'the council is run again after an amendment (4py)' }))];
  return { order: out, gone };
}

// the first name free, so one kept document never replaces another
function free(base, ext) {
  let to = `${base}${ext}`;
  for (let n = 2; fs.existsSync(to); n++) to = `${base}.${n}${ext}`;
  return to;
}

/** Keeps the removed records, and the documents they filed, in the
 * order's superseded folder (`dir`); returns the stem written. */
export function keepSuperseded(dir, gone, at = new Date().toISOString()) {
  const stem = path.join(dir, `${at.replace(/[:.]/g, '-')}-council`);
  fs.mkdirSync(dir, { recursive: true });
  writeAtomic(`${stem}.records.json`,
    `${JSON.stringify({ records: gone }, null, 1)}\n`);
  for (const r of gone) {
    for (const f of list(r.files)) {
      if (fs.existsSync(f)) {
        fs.copyFileSync(f, free(`${stem}.${r.artifact}`, path.extname(f)));
      }
    }
  }
  return stem;
}

/** Whether the council runs again: an unseen amendment, or `--remake`
 * (the five do not meet the owner's rule, 4rf) on an order that has one. */
export const councilAgain = (order, opts = {}) => councilStale(order)
  || (opts.remake !== undefined
    && list(order.records).some((r) => r.artifact === 'council-record'));
