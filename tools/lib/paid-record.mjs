// A paid or client-facing state file that cannot be read holds its work:
// it throws, and one row stands for the Account Manager in the job's
// folder, or beside the file where no job is named.
import fs from 'node:fs';
import path from 'node:path';
import { fileHeldIn } from './held-file.mjs';
import { ownRecord } from './own-record.mjs';
import { usageContext } from './usage.mjs';

/** The parsed file, undefined where there is none. */
export function heldRecord(file, dir = path.dirname(file)) {
  try {
    return ownRecord(file);
  } catch (e) {
    const c = usageContext();
    const job = c.root && c.job ? path.resolve(c.root, c.job) : null;
    const home = job && fs.existsSync(job) ? job : dir;
    fileHeldIn(home, { order: c.job ?? path.basename(home),
      matter: path.basename(file), seat: 'account-manager', why: e.message });
    throw e;
  }
}
