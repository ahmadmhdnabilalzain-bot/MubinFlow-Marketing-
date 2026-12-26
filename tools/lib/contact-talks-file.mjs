// The one way the contact check writes a talk. A write reads the order
// file under its lock, changes its one talk and writes: a list read before
// a seat was asked is never written back over what happened meanwhile.
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { lockRun, unlockRun } from './run-lock.mjs';
import { atHome, homed } from './talk-home.mjs';

const PAUSE = new Int32Array(new SharedArrayBuffer(4));
const TRIES = 500;

function locked(file, fn) {
  const lock = `${file}.talk-lock`;
  for (let n = 0; !lockRun(lock); n += 1) {
    if (n === TRIES) throw new Error(`talk: ${file} stays locked`);
    Atomics.wait(PAUSE, 0, 0, 10);
  }
  try { return fn(); } finally { unlockRun(lock); }
}

/** The talks on file, for reading only. */
export const talksIn = (file) => readOrder(file).contactTalks ?? [];

/** `fn(talk | undefined)` gives the talk to keep, or null to remove it. */
export function changeTalk(file, id, fn) {
  return locked(file, () => {
    const order = readOrder(file);
    const talks = [...order.contactTalks ?? []];
    const i = talks.findIndex((t) => t.id === id);
    const next = fn(talks[i]);
    if (next === null) talks.splice(i < 0 ? talks.length : i, 1);
    else if (i < 0) talks.push(next);
    else talks[i] = next;
    writeOrder(file, { ...order, contactTalks: talks });
    return next;
  });
}

/** The talks for the engine of a talk, which works on a list: `save`
 * writes only those it changed itself, one by one, and removes none. The
 * list and each talk on it name the order's `job`, for a held one's row. */
export function talkList(file, job) {
  const talks = structuredClone(talksIn(file));
  atHome(talks, { file, job });
  const seen = new Map(talks.map((t) => [t.id, JSON.stringify(t)]));
  homed(talks, file, job);
  const save = () => {
    homed(talks, file, job);
    for (const t of talks) {
      const now = JSON.stringify(t);
      if (seen.get(t.id) === now) continue;
      changeTalk(file, t.id, () => structuredClone(t));
      seen.set(t.id, now);
    }
  };
  return { talks, save };
}
