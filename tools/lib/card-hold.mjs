// A card set with a talk not yet confirmed stays as filed: no call is made,
// nothing is written or dropped, and one held row stands for the set. Once
// the Account Manager releases that row, the step runs again: its journal
// replays what was answered, so only what is missing is asked.
import { jsonOf } from './gen-loop-record.mjs';
import { TALK_FORM } from './gen-loop-talk.mjs';
import { fileHeld } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { openRows } from './held-rows.mjs';
import { readingOf } from './talk-seats.mjs';
import { HAVE_ASK, haveOf, talkProblems } from './talks.mjs';

const MATTER = 'concept-cards';

/** A talk's ask: true where its reply is one to keep; undefined where `q`
 * is no talk's. A side not yet saying it has the ruling is never kept. */
export function talkReply(q, text) {
  if (q.task.includes(HAVE_ASK)) {
    const got = haveOf(text);
    // the dropper's first read holds or takes back its drop: a verdict
    return q.task.startsWith('The writer ') ? !got.unread
      : got.confirmed === true;
  }
  if (q.task.startsWith(TALK_FORM.rule)) {
    return typeof jsonOf(text, 'the ruling').stands === 'boolean';
  }
  const read = readingOf(q.task);
  if (read) return Boolean(read(text));
  // a dropped card's answer is prose, kept like any read one
  return q.channel === 'cards-drop' ? Boolean(text?.trim()) : undefined;
}

/** True where the set's record has a talk that is not confirmed. */
export const talkWaits = (rec) => rec?.status === 'held'
  && (rec.talks ?? []).some((t) => t.state !== 'confirmed');

const rowed = (file, job) => openRows(file, job)
  .some((r) => r.matter === MATTER);

/** Why the set is held as filed, or undefined where the step may run:
 * `rec` the set's record on file. */
export function heldAsFiled(file, rec, job) {
  return talkWaits(rec) && rec.rowFiled && rowed(file, job)
    ? `concept-cards held: ${talkProblems(rec.talks).join(' | ')}`
    : undefined;
}

/** Files the set's one held row where its new record has a waiting talk. */
export function holdSet(file, rec, job) {
  if (!talkWaits(rec) || rowed(file, job)) return;
  const t = rec.talks.find((x) => x.state !== 'confirmed');
  fileHeld(file, heldRow({ order: job, matter: MATTER, seat: t.to,
    why: `concept-cards is held: ${talkProblems([t])[0]}`,
    at: new Date().toISOString() }));
}
