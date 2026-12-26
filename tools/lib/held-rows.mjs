// The open held rows of an order, wherever a tool files them: the approval
// road of its order file, and held.json in its own folder or its job's. A
// row stays until the answer to its alarm has released it.
import fs from 'node:fs';
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { NO_JOB } from './job-name.mjs';
import { heldList, writeList } from './held-list.mjs';

/** The order's own folder and, where there is one, its job's. */
export function heldDirs(orderFile, job) {
  const root = process.env.MF_JOBS_ROOT;
  const dirs = [path.dirname(path.resolve(orderFile)),
    ...(root && job ? [path.resolve(root, job)] : [])];
  return [...new Set(dirs)].filter((d) => fs.existsSync(d));
}

const read = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
};
/** Every held.json under them: a shelf files beside what it made. */
const lists = (orderFile, job) => [...new Set(heldDirs(orderFile, job)
  .flatMap((d) => fs.readdirSync(d, { recursive: true })
    .map((n) => path.join(d, String(n))))
  .filter((f) => path.basename(f) === 'held.json'))];
/** Another file may share the name and hold no rows. */
const rowsIn = (file, job) => {
  const v = heldList(file, job);
  return Array.isArray(v) ? v : [];
};
/** A row holds the order it names, whichever folder it lies in. */
// only the order's own folders are read, so a row with no known job there
// is this order's: the folder holds, number or none
const unknown = (r) => !r.order || r.order === NO_JOB;
const isOf = (job) => (r) => r.kind === 'held'
  && (!job || r.order === job || unknown(r));

export function openRows(orderFile, job) {
  return [...(read(orderFile)?.approvals ?? []),
    ...lists(orderFile, job).flatMap((f) => rowsIn(f, job))]
    .filter(isOf(job));
}

/** Each row of this order's `matter` becomes `to(row)`; null takes it away. */
export function changeRows(orderFile, job, matter, to) {
  const change = (rows) => rows.flatMap((r) => {
    if (!isOf(job)(r) || r.matter !== matter) return [r];
    const next = to(r);
    return next ? [next] : [];
  });
  const changed = (rows) => JSON.stringify(rows)
    !== JSON.stringify(change(rows));
  withFile(orderFile, () => {
    // read as a writer reads it: a row taken away here stays away
    const order = fs.existsSync(orderFile) ? readOrderFile(orderFile) : null;
    if (order?.approvals && changed(order.approvals)) {
      writeOrderFile(orderFile,
        { ...order, approvals: change(order.approvals) });
    }
  });
  for (const file of lists(orderFile, job)) {
    withFile(file, () => {
      const rows = rowsIn(file, job);
      if (changed(rows)) writeList(file, change(rows));
    });
  }
}
