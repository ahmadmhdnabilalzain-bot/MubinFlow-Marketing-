// A paid ask that waits for a silent seat when its order is delivered is
// ended: its record says why and is never asked again, and its row goes
// to the folder's closed list, which the team's alarm is closed by. A row
// that says anything else (a talk, a lost answer, a failed seat) stays.
import fs from 'node:fs';
import path from 'node:path';
import { writeAtomic } from './atomic-write.mjs';
import { rowGoneIn } from './held-file.mjs';

export const DELIVERED_WITHOUT = 'the work was delivered without this '
  + 'answer';

/** The file's value; `or` only where there is no file: any other failed
 * read is thrown, never taken as nothing kept. */
const json = (file, or) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    if (e.code === 'ENOENT') return or;
    throw e;
  }
};

export const ANSWERED_SINCE = 'the answer came in since';

/** Why a record's wait is over at delivery: held by a silence, or filed
 * with a row and answered since (its row was never lifted). */
const overBy = (rec) => {
  if (!rec.matter) return null;
  if (rec.silent && ['held', 'closed'].includes(rec.state)) {
    return DELIVERED_WITHOUT;
  }
  return rec.state === 'unread' && rec.got && !rec.got.is_error
    ? ANSWERED_SINCE : null;
};

/** Every answer record in `dir` whose wait is over. */
function over(dir) {
  const at = path.join(dir, 'answers');
  if (!fs.existsSync(at)) return [];
  return fs.readdirSync(at).filter((f) => f.endsWith('.json'))
    .map((f) => path.join(at, f))
    .map((file) => ({ file, rec: json(file) }))
    .map((x) => ({ ...x, why: overBy(x.rec) }))
    .filter((x) => x.why);
}

/** Safe to run again after a stop at any write: the closed list is filed
 * first, then the row goes, then the record is marked. */
export function endSilentAsks(dir) {
  const closed = path.join(dir, 'closed.json');
  for (const { file, rec, why } of over(dir)) {
    const rows = json(path.join(dir, 'held.json'), []);
    const list = json(closed, []);
    const row = rows.find((r) => r.matter === rec.matter);
    if (row && !list.some((x) => x.matter === rec.matter)) {
      writeAtomic(closed, JSON.stringify([...list,
        { ...row, why, was: row.why }]));
    }
    rowGoneIn(dir, rec.matter);
    // an answer on file stays readable: only a wait is marked closed
    writeAtomic(file, JSON.stringify(why === ANSWERED_SINCE
      ? { ...rec, matter: undefined }
      : { ...rec, state: 'closed', closedWhy: why }));
  }
}
