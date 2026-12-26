// The people talks of one order, on file only. Each reading is fresh, and a
// save changes the talks this reading changed, under the file's lock: what
// another hand wrote meanwhile (a release, another piece) stands. A talk
// that moved since it was read is not written over: the save is refused and
// the work reads again.
import path from 'node:path';
import { locked } from './gen-loop-lock.mjs';
import { keepJson, readKept, talksAt } from './talks.mjs';

/** `{ talks, save }`: the talks as filed now. */
export function storeOf(dir) {
  if (!dir) throw new Error('people talks: no order folder to keep them in');
  const file = path.resolve(dir, 'people', 'talks.json');
  const { talks } = talksAt(file);
  const seen = new Map(talks.map((t) => [t.id, JSON.stringify(t)]));
  const merge = () => {
    const filed = readKept(file, []);
    const mine = talks.filter((t) => JSON.stringify(t) !== seen.get(t.id));
    const moved = mine.find((t) => JSON.stringify(filed
      .find((x) => x.id === t.id)) !== seen.get(t.id));
    if (moved) {
      throw Object.assign(new Error(`talk ${moved.id} moved since it was `
        + 'read: it is not written over'), { moved: true });
    }
    for (const t of mine) {
      const at = filed.findIndex((x) => x.id === t.id);
      if (at < 0) filed.push(t);
      else filed[at] = t;
      seen.set(t.id, JSON.stringify(t));
    }
    keepJson(file, filed);
  };
  return { talks, save: () => locked(`${file}.lock`, merge, { every: 10 }) };
}

const TRIES = 8;
const queues = new Map();

/** Runs `fn` on the work named `key` after what already runs on it here,
 * and again where another process moved its talk meanwhile. */
export function inTurn(key, fn) {
  const run = async () => {
    for (let n = 1; ; n += 1) {
      try { return await fn(); } catch (e) {
        if (!e.moved || n >= TRIES) throw e;
      }
    }
  };
  const next = (queues.get(key) ?? Promise.resolve()).then(run, run);
  queues.set(key, next);
  return next;
}
