// What a row calls the job of a folder, where no caller named one: the
// order file's number, else our own internal job's (`jobs/internal/INT-…`),
// else a client's own record (`clients/C-…`), else "job unknown". Never a
// guess from any other folder's name.
import fs from 'node:fs';
import path from 'node:path';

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
