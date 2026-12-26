// How the wish judge is read and asked. A pass is said, never assumed:
// an empty list of breaches and every wish put named as kept. Anything
// else that names no breach, a breach without words or a call that fails
// is no answer: asked three times, then held on the clock as a talk the
// judge is silent in, its row filed, and never filed as passed.
import path from 'node:path';
import { fileHeldIn } from './held-file.mjs';
import { heldError } from './held-row.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { objectOf, saidWords } from './strict-answer.mjs';
import { ASKINGS, askUntil } from './talk-ask.mjs';
import { due, woken } from './talk-due.mjs';
import { heldFile } from './talk-say.mjs';
import { silentHeld } from './talk-ruling.mjs';
import { talkRules } from './talks.mjs';

const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven',
  'eight', 'nine', 'ten'];

/** The number of a wish as said, where it is one of the `count` put. */
function wishNumber(v, count) {
  // Arabic-Indic digits, both sets, are numbers too
  const said = String(v).replace(/[\u0660-\u0669\u06f0-\u06f9]/g,
    (d) => String(d.charCodeAt(0) & 0xf));
  const word = /^\s*(?:wish\s*)?([a-z]+|\d+)\s*$/i.exec(said)?.[1];
  if (!word) return undefined;
  const n = /^\d+$/.test(word) ? Number(word)
    : NUMBERS.indexOf(word.toLowerCase()) + 1;
  return n >= 1 && n <= count ? n : undefined;
}

/** The breaches as [{n, why}], [] for a pass said in full, or undefined
 * where the reply cannot be read. */
export function wishAnswer(text, count) {
  const j = objectOf(String(text)).value;
  if (!j || !Array.isArray(j.broken)) return undefined;
  const broken = j.broken.map((b) => ({ n: wishNumber(b?.n, count),
    why: saidWords(b?.why) }));
  if (broken.some((b) => !b.n || !b.why)) return undefined;
  if (broken.length) return broken;
  const kept = new Set((Array.isArray(j.kept) ? j.kept : [])
    .map((n) => wishNumber(n, count)));
  return kept.size === count && !kept.has(undefined) ? [] : undefined;
}

const SEATS = { writer: 'copywriter', judge: 'creative-director' };

/** The talk of one unanswered asking, kept in `file` beside the passes:
 * other pieces write the same file, so only this talk is put back. */
function keeper(file, id) {
  const change = (fn) => {
    const held = heldFile(file);
    held.talks = fn(held.talks ?? []);
    held.save();
  };
  return { get: () => heldFile(file).talks?.find((t) => t.id === id),
    put: (talk) => change((all) => [...all.filter((t) => t.id !== id), talk]),
    drop: () => change((all) => all.filter((t) => t.id !== id)) };
}

const UNREAD = 'the check against the client\'s wishes gave no answer that '
  + 'can be read';

/** The order's folder, where `file` lies under `talks/`. */
const orderDir = (file) => path.dirname(path.dirname(file));

/** The row of a held asking, made sure of, as the error that holds the
 * piece: it names the row, so its road holds this piece and no other. */
function holding(file, job, matter, clock = true) {
  const dir = orderDir(file);
  fileHeldIn(dir, { order: job, matter, seat: SEATS.judge,
    why: `${UNREAD}: the piece is held and asked again` });
  const row = openRows(path.join(dir, 'order.json'), job)
    .find((r) => r.matter === matter);
  return Object.assign(heldError({ ...row, ...(clock && { clock }) }),
    { name: 'TalkHeld', wishUnread: true });
}

/** The row and alarm of a piece's asking are one for the piece; each
 * version of it, or of the wishes, has a talk of its own under them. */
const matterOf = (of) => `wish-judge/${of}`;
const talkOf = (of, mark) => `${matterOf(of)}#${mark.slice(-40)}`;

const dropRows = (file, job, of) => changeRows(path.join(orderDir(file),
  'order.json'), job, matterOf(of), () => null);

/** The newest version takes the piece over: an older one's talk is closed
 * as replaced, and its row goes where no talk of this one holds it.
 * `mark` is the version now judged, none where it needs no judge. */
export function retire(file, job, of, mark) {
  const now = mark && talkOf(of, mark);
  const held = heldFile(file);
  const older = (t) => t.id.startsWith(`${matterOf(of)}#`) && t.id !== now;
  const old = (held.talks ?? []).filter(older);
  if (old.length) {
    held.talks = held.talks.filter((t) => !older(t));
    held.replaced = [...held.replaced ?? [], ...old.map((t) => ({
      of: t.id, by: now ?? 'a version that needs no judge',
      said: t.turns }))];
    held.save();
  }
  if (!(held.talks ?? []).some((t) => t.id === now)) dropRows(file, job, of);
}

/** A person stopped the piece: no more is asked, and the row says so. */
export function stopWish(file, job, { matter, by, words }) {
  const held = heldFile(file);
  held.stopped = { ...held.stopped, [matter]: { by, words } };
  held.save();
  changeRows(path.join(orderDir(file), 'order.json'), job, matter,
    ({ clock: _, ...row }) => ({ ...row,
      why: `Stopped by ${by}: ${words} The piece is not used.` }));
}

/** Throws, asking nothing, where a person stopped the piece. */
export function stoppedPiece(file, job, of) {
  if (heldFile(file).stopped?.[matterOf(of)]) {
    throw holding(file, job, matterOf(of), false);
  }
}

/** The judge's answer by `ask()`, read by `read`; where none comes, the
 * piece is held and this throws. `file` holds the talk, `job` names the
 * order its row holds. */
export async function askJudge({ file, job, of, mark, ask, read, now }) {
  const at = now ?? (() => new Date().toISOString());
  if (file && !(job && of)) {
    throw new Error('the wish check names no order or no piece');
  }
  const id = talkOf(of, mark);
  const store = file && keeper(file, id);
  let talk = store?.get();
  if (!talk) {
    const r = await talkRules();
    talk = r.marketingTalkOpen({ id, client: 'us', channel: 'wish-check',
      opener: SEATS.writer, to: SEATS.judge,
      event: 'answerer',
      question: 'A piece waits to be checked against the client\'s '
        + 'standing wishes.' }, at());
  } else if (silentHeld(talk)) {
    if (!due(talk, at())) throw holding(file, job, matterOf(of));
    talk = woken(talk, at());
  } else if (talk.turns.at(-1)?.reasked) {
    // woken by the order's clock: one asking a wake
    talk = { ...talk, asks: { [SEATS.judge]: ASKINGS - 1 } };
  }
  // a call that fails or gives nothing has not answered
  const answer = async () => {
    try { return (await ask()) ?? undefined; } catch (e) {
      if (e.held) throw e;
      return undefined;
    }
  };
  const got = await askUntil(talk, SEATS.judge, answer, read,
    () => store?.put(talk));
  if (got === undefined) {
    if (!store) throw new Error(UNREAD);
    const { marketingTalkHold } = await import(
      '../../packages/engine/src/marketing/talk-asked.ts');
    talk = marketingTalkHold(talk, SEATS.judge,
      `${SEATS.judge} gave no readable answer.`, at(), true);
    store.put(talk);
    throw holding(file, job, matterOf(of));
  }
  if (store?.get()) {
    // the row first: a death between leaves the talk, asked once more
    dropRows(file, job, of);
    store.drop();
  }
  return got;
}
