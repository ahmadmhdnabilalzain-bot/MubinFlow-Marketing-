// The open held rows of an order, wherever a tool files them: the approval
// road of its order file, and held.json in its own folder or its job's. A
// row stays until the answer to its alarm has released it.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { withFile } from './file-lock.mjs';
import { writeOrderFile } from './hand-edit.mjs';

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
const rowsIn = (file) => {
  const v = read(file);
  return Array.isArray(v) ? v : [];
};
/** A row holds the order it names, whichever folder it lies in. */
const isOf = (job) => (r) => r.kind === 'held'
  && (!job || r.order === job);

export function openRows(orderFile, job) {
  return [...(read(orderFile)?.approvals ?? []),
    ...lists(orderFile, job).flatMap(rowsIn)].filter(isOf(job));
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
    const order = read(orderFile);
    if (order?.approvals && changed(order.approvals)) {
      writeOrderFile(orderFile,
        { ...order, approvals: change(order.approvals) });
    }
  });
  for (const file of lists(orderFile, job)) {
    withFile(file, () => {
      const rows = rowsIn(file);
      if (changed(rows)) {
        writeAtomic(file, `${JSON.stringify(change(rows), null, 1)}\n`);
      }
    });
  }
}
