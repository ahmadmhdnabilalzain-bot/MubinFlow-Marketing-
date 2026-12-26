// Which talks a live run holds. A run takes a lease on a talk for as long
// as it works on it; the lease names its process, so it holds through any
// length of work and is free the moment that process dies. Nothing is ever
// told from time alone.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { tryLock } from './file-lock.mjs';

const home = () => path.join(process.env.MF_JOBS_ROOT || os.tmpdir(),
  '.talk-leases');
/** A talk and its later talks on the matter are one. */
const stem = (id) => createHash('sha256').update(String(id).split('#')[0])
  .digest('hex').slice(0, 24);
let taken = 0;

/** Takes a lease on talk `id`; returns what gives it back. */
export function leaseTalk(id) {
  taken += 1;
  return tryLock(path.join(home(),
    `${stem(id)}.${process.pid}.${taken}.lease`)) ?? (() => {});
}

/** True while a live process holds a lease on talk `id`. A dead one's is
 * cleared on the way. */
export function leased(id) {
  if (!fs.existsSync(home())) return false;
  let live = false;
  for (const name of fs.readdirSync(home())) {
    if (!name.startsWith(`${stem(id)}.`) || !name.endsWith('.lease')) continue;
    const free = tryLock(path.join(home(), name));
    if (free) free();
    else live = true;
  }
  return live;
}
