// How the wish judge is read and asked. A pass is said, never assumed:
// an empty list of breaches and every wish put named as kept. Anything
// else that names no breach, a breach without words or a call that fails
// is no answer: asked three times, then held on the clock as a talk the
// judge is silent in, its row filed, and never filed as passed.
import path from 'node:path';
import { askClocked, holding, orderDir } from './clocked-ask.mjs';
import { changeRows } from './held-rows.mjs';
import { objectOf, saidWords } from './strict-answer.mjs';
import { heldFile } from './talk-say.mjs';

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

/** The wish judge's asking, on the clock (lib/clocked-ask.mjs). Its
 * row and alarm are one for the piece. */
const WISH = { prefix: 'wish-judge', channel: 'wish-check',
  opener: 'copywriter', to: 'creative-director',
  question: 'A piece waits to be checked against the client\'s standing '
    + 'wishes.',
  unread: 'the check against the client\'s wishes gave no answer that can '
    + 'be read',
  held: 'the piece is held and asked again; answer this row with reply '
    + 'stop or go-on' };

const matterOf = (of) => `${WISH.prefix}/${of}`;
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
      why: `Stopped by ${by}: ${words} The piece is not used; `
        + 'reply go-on to take it back' }));
}

/** The stop is taken back: the row goes on where it was. */
export function goOn(file, job, { matter }) {
  const held = heldFile(file);
  const { [matter]: _, ...rest } = held.stopped ?? {};
  held.stopped = rest;
  held.save();
  changeRows(path.join(orderDir(file), 'order.json'), job, matter,
    (row) => ({ ...row, clock: true,
      why: `${WISH.unread}: ${WISH.held}` }));
}

/** Throws, asking nothing, where a person stopped the piece. */
export function stoppedPiece(file, job, of) {
  if (heldFile(file).stopped?.[matterOf(of)]) {
    throw holding(WISH, file, job, matterOf(of), false);
  }
}

/** The judge's answer by `ask()`; where none comes, the piece is held
 * and this throws. */
export const askJudge = (o) => askClocked(WISH, o);
