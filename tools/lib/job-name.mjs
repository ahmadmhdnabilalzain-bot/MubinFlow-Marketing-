// What a row calls the job of a folder, where no caller named one: the
// order file's number, else our own internal job's (`jobs/internal/INT-…`),
// else a client's own record (`clients/C-…`), else "job unknown". Never a
// guess from any other folder's name.
import fs from 'node:fs';
import path from 'node:path';
import { CLIENT_NUMBER, JOB_NUMBER } from './job-number.mjs';

export const NO_JOB = 'job unknown';

export function jobName(dir) {
  try {
    const o = JSON.parse(fs.readFileSync(path.join(dir, 'order.json')));
    const got = o.jobNumber ?? o.orderId;
    if (got) return got;
  } catch { /* no order that reads: the folder says what it can */ }
  const at = path.resolve(dir);
  const name = path.basename(at);
  const kind = path.basename(path.dirname(at));
  // a client may write before any order: the row is on their own record
  if (kind === 'clients' && /^C-\d+$/.test(name)) return name;
  return kind === 'internal' && /^INT-[\w-]+$/.test(name) ? name : NO_JOB;
}

/** The job folder of a job number under a jobs root, or null. */
export function jobDir(root, job) {
  const c = new RegExp(`^(${CLIENT_NUMBER})-J\\d{3,}$`).exec(job);
  if (!c) return path.join(root, 'internal', job);
  const base = path.join(root, 'clients', c[1], 'jobs');
  if (!fs.existsSync(base)) return null;
  const hit = fs.readdirSync(base).find((n) => n.startsWith(`${job}-`));
  return hit ? path.join(base, hit) : null;
}

/** The job number the gateway takes (4la): an agency job number as it
 * is, else an internal one; the order id in the folder keeps it order
 * work (4ys). */
export const gateJob = (job) => (new RegExp(`^${JOB_NUMBER}$`).test(job) ? job
  : `INT-${job.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}`);
