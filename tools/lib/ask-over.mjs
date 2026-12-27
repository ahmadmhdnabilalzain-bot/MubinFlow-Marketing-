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

const json = (file, or) => (fs.existsSync(file)
  ? JSON.parse(fs.readFileSync(file, 'utf8')) : or);

/** Every answer record in `dir` that a silence holds. */
function silent(dir) {
  const at = path.join(dir, 'answers');
  if (!fs.existsSync(at)) return [];
  return fs.readdirSync(at).filter((f) => f.endsWith('.json'))
    .map((f) => path.join(at, f))
    .map((file) => ({ file, rec: json(file) }))
    .filter(({ rec }) => rec.silent && rec.matter
      && ['held', 'closed'].includes(rec.state));
}

/** Safe to run again after a stop at any write: the closed list is filed
 * first, then the row goes, then the record is marked. */
export function endSilentAsks(dir) {
  const closed = path.join(dir, 'closed.json');
  for (const { file, rec } of silent(dir)) {
    const rows = json(path.join(dir, 'held.json'), []);
    const list = json(closed, []);
    const row = rows.find((r) => r.matter === rec.matter);
    if (row && !list.some((x) => x.matter === rec.matter)) {
      writeAtomic(closed, JSON.stringify([...list,
        { ...row, why: DELIVERED_WITHOUT, was: row.why }]));
    }
    rowGoneIn(dir, rec.matter);
    writeAtomic(file, JSON.stringify({ ...rec, state: 'closed',
      closedWhy: DELIVERED_WITHOUT }));
  }
}
