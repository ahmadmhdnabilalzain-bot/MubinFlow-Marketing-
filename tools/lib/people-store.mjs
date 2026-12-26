// The people talks of one order, on file only. Each reading is fresh, and a
// save changes the talks this reading changed, under the file's lock: what
// another hand wrote meanwhile (a release, another piece) stands.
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
    for (const t of talks) {
      const now = JSON.stringify(t);
      if (now === seen.get(t.id)) continue;
      const at = filed.findIndex((x) => x.id === t.id);
      if (at < 0) filed.push(t);
      else filed[at] = t;
      seen.set(t.id, now);
    }
    keepJson(file, filed);
  };
  return { talks, save: () => locked(`${file}.lock`, merge, { every: 10 }) };
}
