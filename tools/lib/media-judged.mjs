// The judgement already bought of a piece is kept beside its talks: while a
// talk on it only waits, the same work is not paid for again.
import fs from 'node:fs';
import { writeAtomic } from './atomic-write.mjs';
import { latestTalk, ruledStop, talksAt } from './judge-talk.mjs';
import { baseOf, takeOf, talksFile } from './media-piece.mjs';
import { silentHeld } from './talk-ruling.mjs';

const judgedFile = (a) => talksFile(a).replace(/talks\.json$/,
  'judged.json');

/** A talk that only waits: for a yes, or for a new take on a ruling. */
const waits = (t) => !!t && (silentHeld(t)
  || !['open', 'confirmed'].includes(t.state)
  || (ruledStop(t) && !t.acted));

/** A talk returned to its maker, before any ruling. */
const open = (t) => t?.state === 'open' && !t.ruler;

/** True where the run would only hand the same work to an open talk again:
 * no new round, nothing is asked. `kept`: keptJudgement(a). */
export function sameAsLast(a, kept) {
  if (kept?.talked !== true) return false;
  const { talks } = talksAt(talksFile(a));
  return open(latestTalk(talks, baseOf(talks, a)));
}

/** `judged.take` is the print of the work the judge was shown, taken
 * before it was asked. */
export const keepJudgement = (a, judged) => writeAtomic(judgedFile(a),
  JSON.stringify(judged));

/** The judgement already bought of this very work, while its talk waits;
 * else undefined: the work is judged. */
export function keptJudgement(a) {
  if (!fs.existsSync(judgedFile(a))) return undefined;
  const kept = JSON.parse(fs.readFileSync(judgedFile(a), 'utf8'));
  const { talks } = talksAt(talksFile(a));
  const talk = latestTalk(talks, baseOf(talks, a));
  // `talked` false: the run died before its talk had this judgement
  // the same work on a talk not yet closed is not paid for again
  return kept.take === takeOf([a.task, ...a.media]) && (kept.talked === false
    || open(talk) || waits(talk))
    ? kept : undefined;
}
