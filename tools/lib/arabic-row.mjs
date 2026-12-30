// The row of a held or failed run of the Arabic gate's own command: on its
// job's order where there is one, else on the list of all jobs; an
// approving run takes it away.
import path from 'node:path';
import { closeGateRow, gateRow } from './gate-row.mjs';
import { commandNow } from './hand-in.mjs';
import { jobHome } from './job-home.mjs';

function rowOf(subject, f) {
  const root = f['jobs-root'] ?? process.env.MF_JOBS_ROOT;
  return { file: root && f.job && path.join(jobHome(root, f.job), 'order.json'),
    // by job: one list holds the rows of jobs that have no order
    job: f.job, matter: `arabic-approve/${f.job ?? 'none'}/${subject}` };
}

export function tellArabic(subject, f, why) {
  gateRow({ ...rowOf(subject, f), seat: 'copywriter', why: `the Arabic of ${
    subject} is held: ${why}. After the answer, run it again: ${
    commandNow()} #` });
}

export const closeArabic = (subject, f) => closeGateRow(rowOf(subject, f));
