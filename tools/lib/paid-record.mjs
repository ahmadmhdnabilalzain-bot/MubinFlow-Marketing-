// A paid or client-facing state file that cannot be read holds its work:
// it throws, and one row stands for the Account Manager in the job's
// folder, or beside the file where no job is named.
import fs from 'node:fs';
import path from 'node:path';
import { fileHeldIn, rowGoneIn } from './held-file.mjs';
import { ownRecord, parseJson } from './own-record.mjs';
import { usageContext } from './usage.mjs';

const rowsOf = (dir) => ['held.json', 'order.json'].flatMap((n) => {
  try {
    const v = parseJson(fs.readFileSync(path.join(dir, n), 'utf8'));
    return (Array.isArray(v) ? v : v.approvals ?? [])
      .filter((r) => r?.unread);
  } catch {
    // a list nobody can read is its own reader's to say
    return [];
  }
});

const reads = (file) => {
  try { return ownRecord(file) !== undefined; } catch { return false; }
};

/** A row ends by itself once its file reads again; a paid record's also
 * once the record is gone, its matter settled. It goes by what the row
 * holds, never by its words. */
export function liftMended(dir) {
  for (const r of rowsOf(dir)) {
    const gone = r.settled
      && !fs.lstatSync(r.unread, { throwIfNoEntry: false });
    if (gone || reads(r.unread)) rowGoneIn(dir, r.matter);
  }
}

/** Where the row of a paid record lies: the job's folder, else beside. */
function homeOf(dir) {
  const c = usageContext();
  const job = c.root && c.job ? path.resolve(c.root, c.job) : null;
  const inside = job && !fs.existsSync(job) && c.root
    ? path.resolve(c.root, 'internal', c.job) : job;
  return { job: c.job, home: inside && fs.existsSync(inside) ? inside : dir };
}

/** The parsed file, undefined where there is none. */
export function heldRecord(file, dir = path.dirname(file)) {
  const { job, home } = homeOf(dir);
  let got;
  try {
    got = ownRecord(file);
  } catch (e) {
    fileHeldIn(home, { order: job ?? path.basename(home),
      matter: path.basename(file), seat: 'account-manager', why: e.message,
      unread: path.resolve(file), settled: true });
    throw e;
  }
  liftMended(home);
  return got;
}
