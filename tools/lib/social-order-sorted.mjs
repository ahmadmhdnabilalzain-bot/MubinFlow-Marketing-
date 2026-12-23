// What a retry may take up again, and what the client's comment asked
// (LEDGER 4zd): every paid answer is filed as soon as it passes, and a
// comment is sorted before anything is changed: a mend keeps the idea,
// only a clear no to it asks for new ones.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { keptAnswer } from './social-order-terms.mjs';
import { jobDir } from './social-pictures.mjs';
import { notOwn } from './social-refused.mjs';

// the history and the screens change by the day, not the question
const stable = (k, v) => (k === 'clientHistory' || k === 'productScreens'
  ? undefined : v);

// the job tries three times: each retry takes up what was paid for, and
// an answer that can never pass is not kept for ever
const RETRIES = 2;

/** `resume(c, o, kind, asked, make)`: make(), or its filed answer. */
export const resumer = (jobsRoot, jobOf) => (c, o, kind, asked, make) => {
  const q = JSON.parse(JSON.stringify(asked, stable) ?? 'null');
  const key = createHash('sha256').update(JSON.stringify(q)).digest('hex')
    .slice(0, 16);
  return keptAnswer(path.join(jobDir(jobsRoot, jobOf(o)), 'words',
    `${c}-${o}-${kind}-${key}.json`), q, make, RETRIES);
};

/** The sorting of comments for one order. `sorter(c, o, words, piece)`
 * is the app's comment reader; with none, a comment is a mend. */
export function commentSorter({ sorter, dir, briefOf, resume }) {
  const file = (c, o) => path.join(dir(c, o), 'refused-things.json');
  const things = (c, o) => {
    try { return JSON.parse(fs.readFileSync(file(c, o), 'utf8')); }
    catch (e) {
      if (e.code === 'ENOENT') return [];
      throw e;
    }
  };
  const sortOf = async (c, o, words, piece) => {
    const none = { newIdea: false, standOn: '' };
    if (!sorter || !words?.trim()) return none;
    const shown = piece && { idea: piece.campaign?.idea,
      picture: piece.picture, caption: piece.caption,
      design: piece.design?.copy };
    const r = await resume(c, o, 'sort', { words, shown },
      () => sorter(c, o, words, shown));
    const more = notOwn(r.refusedThings ?? [], await briefOf(c, o));
    if (more.length) {
      fs.mkdirSync(dir(c, o), { recursive: true });
      fs.writeFileSync(file(c, o), JSON.stringify([...new Set([
        ...things(c, o), ...more])]));
    }
    return { newIdea: r.ideaRefused === true, standOn: r.standOn ?? '' };
  };
  return { sortOf, things };
}

/** The line that holds a mend to the idea the client kept. */
export const keepLine = (campaign, words) => (campaign?.idea ? 'This is a '
  + 'mend: keep this idea, its scene and its cover line, and change only '
  + `what is asked (${JSON.stringify(words)}): ${campaign.idea}` : '');

/** The mended piece still stands on the client's kept idea. */
export function keptIdea(w, old) {
  if (!old.campaign?.idea) return w;
  return { ...w, campaign: { ...w.campaign, ...Object.fromEntries(['idea',
    'difference', 'refused', 'passedOver'].filter((k) => old.campaign[k])
    .map((k) => [k, old.campaign[k]])) } };
}
