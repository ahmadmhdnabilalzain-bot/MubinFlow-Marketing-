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
const INSIDE = new Set(['docs', 'talks', 'arabic-talk', 'people']);

/** The order's folder a talk file lies in: the nearest one with an order
 * file, else the folder itself; '' where the talk is in no file. */
function orderFolder(file) {
  if (!file) return '';
  let at = path.dirname(path.resolve(file));
  const own = INSIDE.has(path.basename(at)) ? path.dirname(at) : at;
  for (let up = 0; up < 5; up += 1, at = path.dirname(at)) {
    if (fs.existsSync(path.join(at, 'order.json'))) return at;
  }
  return own;
}

/** A talk and its later talks on the matter are one, in one order. */
const stem = (id, folder) => createHash('sha256')
  .update(`${folder}\n${String(id).split('#')[0]}`).digest('hex')
  .slice(0, 24);
let taken = 0;

/** Takes a lease on talk `id` filed at `file`; returns what gives it
 * back. */
export function leaseTalk(id, file) {
  taken += 1;
  return tryLock(path.join(home(), `${stem(id, orderFolder(file))}.${
    process.pid}.${taken}.lease`)) ?? (() => {});
}

/** True while a live process holds a lease on talk `id` of the order
 * whose file `file` lies in, or on one by a run that named no file. A dead
 * one's is cleared on the way. */
export function leased(id, file) {
  if (!fs.existsSync(home())) return false;
  const mine = [stem(id, orderFolder(file)), stem(id, '')];
  let live = false;
  for (const name of fs.readdirSync(home())) {
    if (!mine.includes(name.split('.')[0]) || !name.endsWith('.lease')) {
      continue;
    }
    const free = tryLock(path.join(home(), name));
    if (free) free();
    else live = true;
  }
  return live;
}
