// What the card step does for its talks (cards-talk.mjs): which replies its
// journal keeps, and the held row of each talk that waits.
import { TALK_FORM } from './gen-loop-talk.mjs';
import { DROP_READ } from './cards-drop-talk.mjs';
import { cardSeats } from './cards-talk.mjs';
import { readingOf } from './talk-seats.mjs';
import { owedCheck } from './talk-asker.mjs';
import { unfinished } from './talk-unfinished.mjs';
import { HAVE_ASK, haveOf, ruleOf, takeBackOf, talkProblems }
  from './talks.mjs';
import { TAKE_BACK_SHAPE } from './talk-second.mjs';
import { fileHeld } from './held-file.mjs';
import { heldRow } from './held-row.mjs';
import { openRows } from './held-rows.mjs';

/** A talk's ask: true where its reply is one to keep; undefined where `q`
 * is no talk's. A side not yet saying it has the ruling is never kept: the
 * next run asks it again, and nothing else. */
export function talkReply(q, text) {
  // the dropper's read says its own fields
  if (q.task.includes(HAVE_ASK) || q.task.startsWith(DROP_READ)) {
    const got = haveOf(text);
    // the dropper's first read holds or takes back its drop: a verdict
    return q.task.startsWith(DROP_READ) ? !got.unread
      : got.confirmed === true;
  }
  // the manager asked to take back: its own shape, not a ruling's
  if (q.task.includes(TAKE_BACK_SHAPE)) return takeBackOf(text) !== null;
  if (q.task.startsWith(TALK_FORM.rule)) {
    return ruleOf(text) !== null;
  }
  const read = readingOf(q.task);
  if (read) return Boolean(read(text));
  // a dropped card's answer is prose, kept like any read one
  return q.channel === 'cards-drop' ? Boolean(text?.trim()) : undefined;
}

/** Why a confirmed talk still holds: its ruling could not be carried out.
 * Work made and not yet read is the clock's, not this. */
const stuck = (t) => (t.state === 'confirmed' && !owedCheck(t)
  ? talkProblems([t])[0] : undefined);

const why = (t) => talkProblems([t])[0];

/** Every talk the set's record files: the set's own and each rule read's. */
export const talksOf = (rec) => [...rec?.talks ?? [],
  ...Object.values(rec?.ruleReads ?? {}).flatMap((r) => r.talks ?? [])];

/** `rec`, held where a rule read's talk still waits: a side that has not
 * confirmed the manager's ruling keeps the set from being ready. */
export function heldForRules(rec) {
  const left = talksOf({ ruleReads: rec.ruleReads }).filter(why);
  return left.length ? { ...rec, status: 'held', shown: [],
    reasons: [...rec.reasons, ...talkProblems(left)] } : rec;
}

/** True where the set's record has a talk that still holds it. */
export const talkWaits = (rec) => rec?.status === 'held'
  && talksOf(rec).some(why);

/** True where `open` holds the talk's row: under its id or, for a rule
 * read's talk, under the matter the reader files it (rule-filed.mjs). */
const rowed = (open, id) => open.has(id) || open.has(
  id.replace(/^rule-read:/, 'rule-read-').replace(/#\d+$/, ''));

/** Why the set is held as filed, or undefined where the step may run: no
 * call and no write while each waiting talk's row is open. A release, by
 * the Account Manager or the clock, takes a row away. */
export function heldAsFiled(file, rec, job) {
  if (!talkWaits(rec) || !rec.rowFiled) return undefined;
  const open = new Set(openRows(file, job).map((r) => r.matter));
  const waiting = talksOf(rec).filter(why);
  return waiting.every((t) => rowed(open, t.id))
    ? `concept-cards held: ${talkProblems(waiting).join(' | ')}`
    : undefined;
}

/** The ranker's own word on a carried talk, as the helper takes a yes. */
const word = (d) => async (t) => {
  const v = await cardSeats(d).reread(t);
  return { confirmed: v.settled, words: v.words };
};

/** `asked`, with the rework of each card whose ruled talk came to nothing
 * and whose row has since been released marked to be asked again. */
export function reworkAgain(asked, before, file, job) {
  const open = new Set(openRows(file, job).map((r) => r.matter));
  // the set's own card talk, or the card's rule-read talk (`#n` if raised)
  const own = new RegExp(`^(?:${job}/card-|rule-read:)([\\w-]+)`);
  for (const t of talksOf(before).filter((x) => stuck(x)
    && !rowed(open, x.id))) {
    const id = own.exec(t.id)?.[1];
    if (id) asked[`rework:${id}`] = (asked[`rework:${id}`] ?? 0) + 1;
  }
  return asked;
}

/** `rec` with every waiting talk of the record on file that this run did
 * not take up: a filed talk never leaves the record unconfirmed. One whose
 * card now has a score is put to the ranker for its word. */
export async function carryTalks(rec, before, file, d) {
  const has = new Set((rec.talks ?? []).map((t) => t.id));
  const talks = structuredClone((before?.talks ?? [])
    .filter((t) => why(t) && !has.has(t.id)));
  if (!talks.length) return rec;
  const blank = (rec.unscored ?? []).map((id) => `${d.job}/card-${id}`);
  try {
    await unfinished({ talks, file, order: d.job, matter: 'concept-cards',
      of: (t) => !blank.includes(t.id), ...cardSeats(d), confirm: word(d) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
  }
  const all = [...rec.talks ?? [], ...talks];
  const left = talks.filter(why);
  return { ...rec, talks: all, ...(left.length ? { status: 'held',
    shown: [], reasons: [...rec.reasons, ...talkProblems(left)] } : {}) };
}

/** One held row for each of the set's talks that waits, and none for the
 * rest: the shared helper's, then one for any it does not cover (a rework
 * that could not be made, an answer nobody ruled on). */
export async function fileCardRows(file, rec, d) {
  const talks = structuredClone(rec.talks ?? []);
  try {
    await unfinished({ talks, file, order: d.job, matter: 'concept-cards',
      of: (t) => !stuck(t), ...cardSeats(d) });
  } catch (e) {
    if (e.name !== 'TalkHeld') throw e;
  }
  const open = new Set(openRows(file, d.job).map((r) => r.matter));
  for (const t of talksOf(rec).filter((x) => why(x) && !rowed(open, x.id))) {
    fileHeld(file, heldRow({ order: d.job, matter: t.id, talk: t.id,
      owner: 'talk',
      seat: t.to,
      why: `concept-cards is held: ${why(t)}`,
      at: new Date().toISOString() }));
  }
}
