// The talk of a rule read, filed beside the draft it is about, as each turn
// is made. A run that stopped or was held goes on with that draft: only the
// missing confirmation is asked, and nothing is written again.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { ruleSeats } from './rule-talks.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { keepJson, readKept } from './talks.mjs';

const shaOf = (text) => createHash('sha256').update(text).digest('hex');
const fileOf = (dir, s, kind) => path.join(dir,
  `${kind}-${encodeURIComponent(s.draft.id)}.json`);

/** The filed talks and draft in place of those handed in, where they are
 * of the same first draft. */
export function takeUp(kept, s) {
  if (!kept) return;
  s.from = shaOf(s.draft.text);
  const had = readKept(fileOf(kept, s, 'draft'), null);
  if (had?.from !== s.from) return;
  s.draft = { ...s.draft, text: had.text };
  s.talks = readKept(fileOf(kept, s, 'talks'), s.talks);
}

export function file(kept, s) {
  if (!kept) return;
  keepJson(fileOf(kept, s, 'draft'), { from: s.from, text: s.draft.text });
  keepJson(fileOf(kept, s, 'talks'), s.talks);
}

/** A ruled talk a side has not confirmed is finished: before the round
 * redoes anything, and after it. The helper files and removes its held row,
 * in `rows` (the job's folder). Still without the word, it stays open and
 * the draft stays blocked. Only a filed run has a talk of its own. */
export async function finishTalk(o, s) {
  if (!o.kept) return;
  try {
    await unfinished({ talks: s.talks, save: o.save,
      order: o.job ?? path.basename(o.rows ?? o.kept),
      matter: `rule-read-${s.draft.id}`, of: () => true,
      dir: o.rows ?? o.kept, ...ruleSeats(o) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
  }
}

/** The manager ruled that the draft stands as it is. */
export const letStand = (s) => s.talks.at(-1)?.stands === true;
