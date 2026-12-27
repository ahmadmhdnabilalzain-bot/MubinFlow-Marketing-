// What the paid door holds for one film of one order, for the piece's own
// row: one matter, one answer. A goOn on that row frees each refused send
// (releasePaid: one more take) and closes the door's row for it; a release
// given on the door's row instead is seen here. A picture outside a film
// is never touched.
import fs from 'node:fs';
import path from 'node:path';
import { rowGoneIn } from './held-file.mjs';
import { releaseRow } from './talk-release.mjs';
import { claim, paidDirFor, paidJobsDir } from './paid-jobs.mjs';

const ofFilm = (rec, id) => {
  const at = String(rec.place ?? rec.piece ?? '');
  return String(rec.piece ?? '').startsWith(`${id} `)
    || [`film/${id}`, `film/${id}-dialogue`]
      .some((f) => at === f || at.startsWith(`${f}/`));
};

const read = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch {
    return null; // a record nobody can read has its own row
  }
};

const held = ({ folder, job, id }) => [...new Set([paidDirFor(folder),
  paidJobsDir()])].filter((d) => fs.existsSync(d)).flatMap((dir) =>
  fs.readdirSync(dir).filter((n) => n.endsWith('.json'))
    .map((n) => ({ dir, key: n.slice(0, -5),
      rec: read(path.join(dir, n)) }))
    .filter(({ rec }) => rec?.home?.job === job && ofFilm(rec, id)));

/** This release has had its one making. */
function taken({ dir, key }) {
  const open = claim(dir, key);
  try {
    if (open.rec?.released) open.put({ ...open.rec, acted: true });
  } finally {
    open.done();
  }
}

/** `how`: 'released?' (was the door's own row answered), 'free' (release
 * what is held) or 'drop' (close its rows and buy nothing). */
export async function filmParts({ folder, job, id, how }) {
  const all = held({ folder, job, id });
  if (how === 'released?') {
    return all.some(({ rec }) => rec.released && !rec.acted);
  }
  for (const one of all) {
    const matter = `paid:${one.key}`;
    const open = !one.rec.job && !one.rec.saved;
    if (!open) continue;
    // the one release every paid row has: one more take, its row closed
    if (how === 'free') {
      await releaseRow(path.join(one.rec.home.dir, 'order.json'), job,
        { matter, words: 'go on: the piece\'s row', by: 'account-manager' });
      taken(one);
    }
    rowGoneIn(one.rec.home.dir, matter);
  }
  return true;
}
