// The one way the contact check writes a talk. A talk is on the order file
// and is written as every talk on it is (order-talks.mjs, hand-edit.mjs):
// a list read before a seat was asked is never written back over what
// happened meanwhile.
import { withFile } from './file-lock.mjs';
import { readOrderFile, writeOrderFile } from './hand-edit.mjs';
import { talksOn } from './order-talks.mjs';
import { atHome, homed } from './talk-home.mjs';

const FIELD = 'contactTalks';

/** The talks on file, for reading only. */
export const talksIn = (file) => readOrderFile(file)[FIELD] ?? [];

/** `fn(talk | undefined)` gives the talk to keep, or null to remove it. */
export function changeTalk(file, id, fn) {
  return withFile(file, () => {
    const order = readOrderFile(file);
    const talks = [...order[FIELD] ?? []];
    const i = talks.findIndex((t) => t.id === id);
    // a copy: the file's talk is what the write is measured from
    const next = fn(structuredClone(talks[i]));
    if (next === null) talks.splice(i < 0 ? talks.length : i, 1);
    else if (i < 0) talks.push(next);
    else talks[i] = next;
    writeOrderFile(file, { ...order, [FIELD]: talks });
    return next;
  });
}

/** The talks for the engine of a talk, which works on a list: `save` lays
 * only what it changed itself. The list and each talk on it name the
 * order's `job`, for a held one's row. */
export function talkList(file, job) {
  const kept = talksOn(file, FIELD);
  atHome(kept.talks, { file, job });
  homed(kept.talks, file, job);
  const save = () => {
    homed(kept.talks, file, job);
    kept.save();
  };
  return { talks: kept.talks, save };
}
