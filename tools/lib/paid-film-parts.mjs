// What the paid door holds for a film of one order and its still,
// for the piece's own row: one matter, one answer. A goOn on that row
// frees each refused send (releasePaid: one more take) and closes the
// door's row for it; a release given on the door's row instead is seen
// here. A picture of a piece that is no film is never touched.
import fs from 'node:fs';
import path from 'node:path';
import { rowGoneIn } from './held-file.mjs';
import { releaseRow } from './talk-release.mjs';
import { claim, paidDirFor, paidJobsDir } from './paid-jobs.mjs';

// the still of a film is the piece's cover in the film's 9:16
const ofFilm = (rec, id) => {
  const at = String(rec.place ?? rec.piece ?? '');
  return String(rec.piece ?? '').startsWith(`${id} `)
    || String(rec.piece ?? '').includes(`:${id} cover:9:16:`)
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
 * what is held) or 'drop' (close its rows and buy nothing). `answer`
 * names the answer being acted on: it frees each send once, however
 * often it is acted on. */
export async function filmParts({ folder, job, id, how, answer }) {
  const all = held({ folder, job, id });
  if (how === 'released?') {
    return all.some(({ rec }) => rec.released && !rec.acted);
  }
  for (const one of all) {
    const matter = `paid:${one.key}`;
    const open = !one.rec.job && !one.rec.saved;
    // already freed by this answer: what has happened since keeps its row
    if (!open || how === 'free' && answer && one.rec.freedBy === answer) {
      continue;
    }
    // the one release every paid row has: one more take, its row closed
    if (how === 'free') {
      const freed = await releaseRow(path.join(one.rec.home.dir,
        'order.json'), job, { matter, words: 'go on: the piece\'s row',
        by: 'account-manager', answer });
      // another run has it, or had it: its row is that run's to close
      if (freed === false) continue;
      taken(one);
    }
    rowGoneIn(one.rec.home.dir, matter);
  }
  return true;
}
