// Where each talk is filed, so a held one can name its job: whatever reads
// or writes a talk file says so here. A closed talk's row goes from there.
import fs from 'node:fs';
import path from 'node:path';
import { changeRows } from './held-rows.mjs';

const homes = new WeakMap();

const isTalk = (v) => typeof v.id === 'string' && Array.isArray(v.turns);

/** `value`, each talk in it known to be filed at `file`. */
export function homed(value, file) {
  if (!value || typeof value !== 'object') return value;
  if (isTalk(value)) homes.set(value, path.resolve(file));
  else for (const v of Object.values(value)) homed(v, file);
  return value;
}

/** A road whose talks are not in a talk file says where the job is. */
export const atHome = (talk, file) => homed(talk, file);

const INSIDE = new Set(['docs', 'talks', 'arabic-talk']);

/** The job of the talk filed at `file`: { dir, order }. The folder holding
 * the order, else the job folder itself, whose rows go to held.json. */
function jobOf(file) {
  let at = path.dirname(file);
  const own = INSIDE.has(path.basename(at)) ? path.dirname(at) : at;
  for (let up = 0; up < 3; up += 1, at = path.dirname(at)) {
    const order = path.join(at, 'order.json');
    if (!fs.existsSync(order)) continue;
    const got = JSON.parse(fs.readFileSync(order, 'utf8'));
    const number = got.jobNumber ?? got.orderId;
    return { dir: at, order: number ?? path.basename(at) };
  }
  return { dir: own, order: path.basename(own) };
}

/** The job `talk` is filed in, or undefined where it is filed nowhere. */
export const placeOf = (talk) => (homes.has(talk)
  ? jobOf(homes.get(talk)) : undefined);

/** A closed talk's row goes: that one, no later talk's. */
export function rowClosed(talk) {
  const at = placeOf(talk);
  if (at) {
    changeRows(path.join(at.dir, 'order.json'), at.order, talk.id,
      () => null);
  }
}
