// The people talks of one order, on file only. Each reading is fresh, and a
// save changes the talks this reading changed, under the file's lock: what
// another hand wrote meanwhile (a release, another piece) stands. A talk
// that moved since it was read is not written over: the save is refused and
// the work reads again.
import path from 'node:path';
import { withFile } from './file-lock.mjs';
import { onePass } from './people-answers.mjs';
import { runTime } from './talk-ask.mjs';
import { keepJson, readKept, talksAt } from './talks.mjs';

/** What another hand added to a talk that changes nothing of its course:
 * notes after the turns this reading saw. Null for any other change. */
function notesAdded(before, filed) {
  if (!before || !filed) return null;
  const { turns: had = [], ...was } = before;
  const { turns = [], ...now } = filed;
  if (JSON.stringify(was) !== JSON.stringify(now)
    || JSON.stringify(turns.slice(0, had.length)) !== JSON.stringify(had)) {
    return null;
  }
  const extra = turns.slice(had.length);
  return extra.every((x) => x.kind === 'event' && !x.released && !x.refusal
    && !x.silent) ? extra : null;
}

/** Takes the other hand's notes into `talk`, or refuses the save. */
function join(talk, seen, filed) {
  const before = seen.get(talk.id);
  if (JSON.stringify(filed) === before) return;
  const extra = notesAdded(before && JSON.parse(before), filed);
  if (!extra) {
    throw Object.assign(new Error(`talk ${talk.id} moved since it was read: `
      + 'it is not written over'), { moved: true });
  }
  talk.turns.push(...extra);
}

/** `{ talks, save }`: the talks as filed now. */
export function storeOf(dir) {
  if (!dir) throw new Error('people talks: no order folder to keep them in');
  const file = path.resolve(dir, 'people', 'talks.json');
  const { talks } = talksAt(file);
  const seen = new Map(talks.map((t) => [t.id, JSON.stringify(t)]));
  const merge = () => {
    const filed = readKept(file, []);
    const mine = talks.filter((t) => JSON.stringify(t) !== seen.get(t.id));
    for (const t of mine) {
      join(t, seen, filed.find((x) => x.id === t.id));
    }
    for (const t of mine) {
      const at = filed.findIndex((x) => x.id === t.id);
      if (at < 0) filed.push(t);
      else filed[at] = t;
      seen.set(t.id, JSON.stringify(t));
    }
    keepJson(file, filed);
  };
  return { talks, save: async () => withFile(file, merge) };
}

const TRIES = 8;
const queues = new Map();

/** Runs `fn` on the work named `key` after what already runs on it here,
 * and again where another hand moved its talk meanwhile; `stuck()` where it
 * never stops moving. */
export function inTurn(key, fn, stuck) {
  const passes = async () => {
    for (let n = 1; ; n += 1) {
      try { return await onePass(fn); } catch (e) {
        // a wait that ended is told too: no work is lost in silence
        if (!e.moved && !e.lockWait) throw e;
        if (e.lockWait || n >= TRIES) {
          if (!stuck) throw e;
          return stuck(e);
        }
      }
    }
  };
  // the passes of one turn are one pass of the talks' clock: a call left
  // open by a write that was refused is made again from its kept answer
  const run = () => {
    const turn = new Date().toISOString();
    return runTime.run({ turn, instant: turn,
      now: () => new Date().toISOString() }, passes);
  };
  const next = (queues.get(key) ?? Promise.resolve()).then(run, run);
  queues.set(key, next);
  return next;
}

/** `port` with each of `names` taking its turn on the work `keyOf(args)`. */
export function inTurns(port, names, keyOf, stuck) {
  for (const name of names) {
    const own = port[name];
    port[name] = (a) => inTurn(keyOf(a), () => own(a), (e) => stuck(a, e));
  }
  return port;
}
