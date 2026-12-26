// What the card step does for its talks (cards-talk.mjs): which replies its
// journal keeps, and the held row of each talk that waits.
import { jsonOf } from './gen-loop-record.mjs';
import { TALK_FORM } from './gen-loop-talk.mjs';
import { DROP_READ } from './cards-drop-talk.mjs';
import { cardSeats } from './cards-talk.mjs';
import { readingOf } from './talk-seats.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { HAVE_ASK, haveOf, talkProblems } from './talks.mjs';
import { fileHeld } from './held-file.mjs';
import { heldRow } from './held-row.mjs';

/** A talk's ask: true where its reply is one to keep; undefined where `q`
 * is no talk's. A side not yet saying it has the ruling is never kept: the
 * next run asks it again, and nothing else. */
export function talkReply(q, text) {
  if (q.task.includes(HAVE_ASK)) {
    const got = haveOf(text);
    // the dropper's first read holds or takes back its drop: a verdict
    return q.task.startsWith(DROP_READ) ? !got.unread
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

/** Why a confirmed talk still holds: its ruling could not be carried out. */
const stuck = (t) => (t.state === 'confirmed' ? talkProblems([t])[0]
  : undefined);

/** One held row for each of the set's talks that waits, and none for the
 * rest, filed by the shared helper on the order; a rework that could not
 * be made gets its row too, for the Account Manager. */
export async function fileCardRows(file, rec, d) {
  const talks = structuredClone(rec.talks ?? []);
  try {
    await unfinished({ talks, file, order: d.job, matter: 'concept-cards',
      of: (t) => !stuck(t), ...cardSeats(d) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
  }
  for (const t of talks.filter(stuck)) {
    fileHeld(file, heldRow({ order: d.job, matter: t.id, seat: t.to,
      why: `concept-cards is held: ${stuck(t)}`,
      at: new Date().toISOString() }));
  }
}
