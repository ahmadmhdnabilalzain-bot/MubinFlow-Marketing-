// The one path of a client's comment in every service (LEDGER 4zh). The
// comment is filed first, free and never lost; the reading (a paid call)
// follows, and is tried again when it fails. Its results go to the
// client's standing wishes and facts, and to the app's lessons; what is
// returned is what the client is to be told and whether the piece itself
// is to be changed.
import { fileLessons, openLessons } from './app-lessons.mjs';
import { keepReading, liveWishes, readBook } from './client-wishes.mjs';
import { readComment } from './comment-reading.mjs';
import { ruleAndHave, seatSay } from './talk-say.mjs';
import { settle, talkProblems, talkRules } from './talks.mjs';
import { held as isHeld, PERSON_ASKS, reopen } from './talk-ruling.mjs';
import { dueAfter } from './talk-due.mjs';
import { atHome } from './talk-home.mjs';
import { noAnswer, noTry } from './seat-silence.mjs';
import { resting } from './talk-held.mjs';

// the one door to the team's queue
const door = () => import(
  '../../packages/contract/src/marketing-team-door.ts');

export const COMMENTS = 'client-comments';
export const MOST_TRIES = 3;
/** Silences of one comment after which the team has its row. */
export const SILENT_TOLD = 3;

const keyOf = (c, id) => `${c}/${id}`;

/** One matter is one row, the comment's own (`comment-unread`): a talk
 * about it files its rows nowhere else. */
const ownRow = (talks) => atHome(talks, { on: { approvals: [] } });

/** Files the comment as it was written. `id` names the act it came as,
 * so filing it twice keeps one. */
export async function fileComment(records, { client, id, ...c }) {
  const key = keyOf(client, id);
  if (await records.get(COMMENTS, key)) return key;
  await records.put(COMMENTS, key, { client, id, ...c, status: 'unread',
    tries: 0 });
  return key;
}

/** The matter a person works on the team page, for one comment. */
const matterOf = (c) => `${c.client}/${c.id}/unread`;

/** A time strictly after the last filing: the queue tells filings apart
 * by it, and a person's "done" must never fall on a newer one. */
const laterThan = (at) => new Date(Math.max(Date.now(),
  (Date.parse(at) || 0) + 1)).toISOString();

/** True once a person has marked this filing of the matter done. */
async function actedOn(records, c) {
  const sent = await records.get('senior-queue', matterOf(c));
  const work = await records.get('senior-queue-work', matterOf(c));
  return Boolean(work?.done) && work.of === sent?.at;
}

/** True where the clock has come to the next asking of a silent seat. */
const due = ({ quiet }) => !quiet || Date.now()
  >= Date.parse(quiet.last) + dueAfter(quiet.n - 1) * 60_000;

/** The time a comment was written; the queue is read by it, never by
 * the key. */
const written = (c) => Date.parse(c.at) || 0;

/** A comment a later one must not be read ahead of. */
export const waits = (c) => Boolean(c) && c.status === 'unread'
  && Boolean(c.quiet || c.tries < MOST_TRIES);

/** What is to be taken up, oldest first: unread with tries left, one a
 * silent seat or a refused key left once the clock comes to it or a
 * person has acted, and a comment whose ruling was not had once a person
 * has acted on it. While an older one rests, no newer one is read. */
export async function unreadComments(records, client) {
  const rows = (await records.list(COMMENTS, `${client}/`))
    .map((x) => x.value).filter((c) => c.status === 'unread')
    .sort((a, b) => written(a) - written(b));
  const out = [];
  for (const c of rows) {
    if (!due(c) && !await actedOn(records, c)) break;
    if (c.quiet || c.tries < MOST_TRIES
      || (c.unruled && await actedOn(records, c))) out.push(c);
  }
  return out;
}

const SILENT = 'the reading of a client comment has had no answer; it is '
  + 'asked again by itself';
const REFUSED = 'the key or the credit of the seat that reads client '
  + 'comments was refused; mend it, then mark this done. It is also asked '
  + 'again by itself';

/** No answer, a refused key or a held door: no try is counted and the
 * clock asks again. A refused key has its row at once, a silence from the
 * third one; an answer closes it. */
async function unanswered(records, row, e) {
  const last = new Date().toISOString();
  const quiet = { since: row.quiet?.since ?? last, last,
    n: (row.quiet?.n ?? 0) + 1 };
  const again = await actedOn(records, row);
  await records.put(COMMENTS, keyOf(row.client, row.id), { ...row, quiet,
    error: String(e.message ?? e) });
  if (!e.account && quiet.n < SILENT_TOLD) return;
  // one row a comment; a person's "done" is spent by one asking
  const was = await records.get('senior-queue', matterOf(row));
  const why = e.account ? REFUSED : SILENT;
  if (was?.status === 'open' && !again && was.reasons?.[0] === why) return;
  const { openTeamRow } = await door();
  await openTeamRow(records, matterOf(row), { client: row.client,
    kind: 'comment-unread', silent: true, seat: 'account-manager',
    status: 'open', reasons: [why],
    at: again ? laterThan(was?.at) : was?.at ?? quiet.since });
}

/** An answer came: the silent seat's row closes itself. */
async function answered(records, row) {
  const was = await records.get('senior-queue', matterOf(row));
  if (was?.silent && was.status === 'open') {
    const { changeTeamRow } = await door();
    await changeTeamRow(records, matterOf(row), { status: 'cleared' });
  }
}

/** The tries are spent: a talk still open goes to the seat above both,
 * which rules, and each side says it has the ruling (5df). */
async function ruleOpenTalks(ask, talks, save, again) {
  const rules = await talkRules();
  const say = seatSay((q) => ask({ channel: 'comment-reading', ...q }),
    'comment-reading');
  const seats = ruleAndHave(say);
  // a call that fails is an ask with no ruling
  let lost;
  const rule = (t) => seats.rule(t).catch((e) => {
    if (noTry(e)) throw e;
    lost = e.message;
    return '';
  });
  const ruled = [];
  for (const [i, t] of talks.entries()) {
    if (t.state === 'confirmed') continue;
    if (t.ruler === undefined) talks[i] = rules.marketingTalkRaise(t).talk;
    else if (again) {
      // a person's release ends the wait: the seat is asked at once
      talks[i] = isHeld(t) || resting(t) ? reopen(t, PERSON_ASKS)
        : rules.marketingTalkEvent(t, t.ruler, PERSON_ASKS,
          new Date().toISOString());
    }
    await save();
    const done = await settle(talks, { id: t.id, channel: t.channel,
      // no reading came, so no maker can act: the senior gets the ruling
      opener: t.asker, answerer: t.to, save, act: null,
      material: () => `No reading of the comment was made: ${t.question}`,
      rule, have: seats.have, lift: seats.lift }).catch((e) => {
      if (!lost) throw new Error(e.message, { cause: e });
      // a call that broke is asked again by the clock, as a silence is
      throw noAnswer(`${e.message} (${lost})`);
    });
    // a yes still owed: the clock comes back, and nothing is closed on it
    if (done.state !== 'confirmed') {
      throw noAnswer(`talk ${done.id}: not yet confirmed`);
    }
    ruled.push(...done.turns.filter((x) => x.kind === 'ruling')
      .map((x) => x.text));
  }
  return ruled;
}

async function failed(records, was, e, ask) {
  // the talk and the reading of this run are on the filed row
  const row = await records.get(COMMENTS, keyOf(was.client, was.id)) ?? was;
  if (noTry(e)) return unanswered(records, row, e);
  delete row.quiet;
  const tries = row.tries + 1;
  await records.put(COMMENTS, keyOf(row.client, row.id), { ...row, tries,
    error: String(e.message ?? e) });
  if (tries >= MOST_TRIES) await giveUp(records, row, ask);
}

/** The last reading failed: the open talk is ruled and the case goes to
 * the senior. A silent or broken ruler is asked again by the clock. */
async function giveUp(records, row, ask) {
  const key = keyOf(row.client, row.id);
  const held = await records.get(COMMENTS, key);
  ownRow(held.talks ??= []);
  // taken up again only once a person marked it done (unreadComments)
  const again = Boolean(held.unruled) || await actedOn(records, row);
  delete held.unruled;
  const keep = () => records.put(COMMENTS, key, held);
  let stop;
  let mute;
  const rulings = await ruleOpenTalks(ask, held.talks, keep, again)
    .catch((x) => {
      if (noTry(x)) mute = x;
      else stop = x.message;
      return [];
    });
  if (mute) {
    if (again) held.unruled = true;
    return unanswered(records, held, mute);
  }
  delete held.quiet;
  await answered(records, held);
  if (stop === undefined) stop = talkProblems(held.talks)[0];
  if (stop !== undefined) {
    held.unruled = true;
    held.error = `${held.error}; no ruling: ${stop}`;
  }
  await keep();
  // a new filing: what a person did on the last one does not count for it
  const last = await records.get('senior-queue', matterOf(row));
  const { openTeamRow } = await door();
  await openTeamRow(records, matterOf(row), {
    client: row.client, kind: 'comment-unread', seat: 'account-manager',
    status: 'open', reasons: ['a client comment could not be read',
      ...rulings, ...(stop === undefined ? [] : [`no ruling: ${stop}; `
        + 'it waits: mark it done to have it asked again'])],
    at: laterThan(last?.at) });
}

const unmet = (t) => t.state === 'confirmed' && t.stands === false
  && !t.acted;

/** The row after a person's "done" on a ruling not yet met: its hold is
 * released and the reading has one more try; else the row as it is. */
const released = (row) => (row.unruled && row.talks?.some(unmet)
  ? { ...row, unruled: false, tries: MOST_TRIES - 1,
    talks: row.talks.map((t) => (unmet(t) && isHeld(t)
      ? reopen(t, PERSON_ASKS) : t)) }
  : row);

/** Reads one filed comment and keeps what it holds. `ask` is the metered
 * seat call, `told` the brief the seats read, `terms` the names that
 * may never reach a lesson. null when the reading failed. */
export async function takeComment({ records, profile = records, ask, model,
  row, told,
  piece, terms = [] }) {
  row = released(row);
  // its tries are spent: only the ruling is still owed, no new reading
  if (row.tries >= MOST_TRIES) {
    await giveUp(records, row, ask);
    return null;
  }
  const book = await readBook(profile, row.client);
  const lessons = (await openLessons(records, row.service))
    .map((r) => r.lesson);
  const key = keyOf(row.client, row.id);
  const held = { ...row, talks: ownRow(row.talks ?? []) };
  const save = () => records.put(COMMENTS, key, held);
  const keep = { talks: held.talks, save, id: `${key}/reading`,
    reading: held.held, hold: (r) => { held.held = r; return save(); } };
  let reading;
  try {
    reading = await readComment({ ask, model, comment: row.words, piece,
      told, wishes: liveWishes(book), lessons, service: row.service, keep });
    const open = talkProblems(held.talks);
    if (open.length) throw new Error(open.join('; '));
  } catch (e) { await failed(records, held, e, ask); return null; }
  const meta = { words: row.words, at: row.at, piece: row.piece,
    order: row.order, service: row.service, business: told?.business };
  const kept = await keepReading(profile, row.client, reading, meta);
  const filed = await fileLessons(records, reading.lessons, {
    client: row.client, comment: row.words, at: row.at,
    service: row.service, terms: [...terms, row.client] });
  await answered(records, held);
  const { held: _, quiet: __, ...done } = held;
  await records.put(COMMENTS, key, { ...done, status: 'read', reading,
    lessons: filed });
  return { reading, kept, lessons: filed };
}

/** What the client is told of one reading: the answers to what they
 * asked, what we noted, what we replaced, and each fact played back. */
export function repliesOf({ reading, kept }) {
  const lines = [
    ...reading.questions.filter((q) => q.answer).map((q) => ({
      id: 'answer', vars: { answer: q.answer } })),
    ...kept.wishes.filter((w) => !w.older.length).map((w) => ({
      id: 'wish-noted', vars: { wish: w.wish.say } })),
    ...kept.wishes.filter((w) => w.older.length).map((w) => ({
      id: 'wish-replaced', vars: { wish: w.wish.say,
        old: w.older.map((o) => o.say).join('; ') } })),
    ...kept.facts.map((f) => ({ id: 'fact-check',
      vars: { fact: f.say } })),
  ];
  // nothing to change and nothing to say still gets an answer
  return lines.length || reading.changesPiece ? lines
    : [{ id: 'comment-noted', vars: {} }];
}
