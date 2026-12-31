// The open held rows of an order, wherever a tool files them: the approval
// road of its order file, and held.json in its own folder or its job's. A
// row stays until the answer to its alarm has released it.
import fs from 'node:fs';
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { jobDir, NO_JOB } from './job-name.mjs';
import { heldList, writeList } from './held-list.mjs';
import { repoRoot } from './repo-root.mjs';

/** The folder of all jobs a live run tells on; in a test none. */
export const allJobs = (env = process.env) => !env.NODE_TEST_CONTEXT
  && !env.VITEST && (env.MF_JOBS_ROOT || path.join(repoRoot(), 'jobs'));

/** The folder whose list every order reads; none in a test that names
 * none. */
export const teamRoot = () => process.env.MF_JOBS_ROOT || allJobs();

/** The lists of talks no road placed: one row for every order to see and
 * release, holding none of them. */
const teamLists = () => [...new Set([process.env.MF_JOBS_ROOT, allJobs()]
  .filter(Boolean).map((d) => path.resolve(d, 'held.json')))]
  .filter((f) => fs.existsSync(f));

/** The order's own folder and, where there is one, its job's, which is
 * where the paid door files its rows. */
export function heldDirs(orderFile, job) {
  const root = process.env.MF_JOBS_ROOT;
  const dirs = [path.dirname(path.resolve(orderFile)),
    ...(root && job ? [jobDir(root, job)] : [])]
    // a client job with no folder has no rows; reading makes none
    .filter(Boolean).map((d) => path.resolve(d));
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

/** The rows that hold this order, and those of the team's lists, marked
 * `team`. */
export function openRows(orderFile, job) {
  const team = teamLists();
  return [...(read(orderFile)?.approvals ?? []),
    ...lists(orderFile, job).filter((f) => !team.includes(f))
      .flatMap((f) => rowsIn(f, job)),
    ...team.flatMap((f) => rowsIn(f, job).map((r) => (
      { ...r, team: true })))].filter((r) => r && isOf(job)(r));
}

/** The rows this order's run waits for. */
export const orderRows = (orderFile, job) => openRows(orderFile, job)
  .filter((r) => !r.team);

/** Each row of this order's `matter` becomes `to(row)`; null takes it away. */
export function changeRows(orderFile, job, matter, to) {
  const change = (rows) => rows.flatMap((r) => {
    if (!r) return [];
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
  for (const file of new Set([...lists(orderFile, job), ...teamLists()])) {
    withFile(file, () => {
      const rows = rowsIn(file, job);
      if (changed(rows)) writeList(file, change(rows));
    });
  }
}
