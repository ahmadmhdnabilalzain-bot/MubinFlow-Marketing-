// How the wish judge is read and asked. A pass is said, never assumed:
// an empty list of breaches and every wish put named as kept. Anything
// else that names no breach is no answer: asked three times, then held on
// the clock as a talk the judge is silent in, and never filed as passed.
import fs from 'node:fs';
import path from 'node:path';
import { changeRows } from './held-rows.mjs';
import { askUntil } from './talk-ask.mjs';
import { due, woken } from './talk-due.mjs';
import { heldFile } from './talk-say.mjs';
import { silentHeld } from './talk-ruling.mjs';
import { talkRules } from './talks.mjs';

const NUMBERS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven',
  'eight', 'nine', 'ten'];

/** The number of a wish as said, where it is one of the `count` put. */
function wishNumber(v, count) {
  const word = /^\s*(?:wish\s*)?([a-z]+|\d+)\s*$/i.exec(String(v))?.[1];
  if (!word) return undefined;
  const n = /^\d+$/.test(word) ? Number(word)
    : NUMBERS.indexOf(word.toLowerCase()) + 1;
  return n >= 1 && n <= count ? n : undefined;
}

/** The breaches as [{n, why}], [] for a pass said in full, or undefined
 * where the reply cannot be read. */
export function wishAnswer(text, count) {
  let j;
  try { j = JSON.parse(/\{[\s\S]*\}/.exec(String(text))[0]); } catch {
    return undefined;
  }
  if (!Array.isArray(j.broken)) return undefined;
  const broken = j.broken.map((b) => ({ n: wishNumber(b?.n, count),
    why: typeof b?.why === 'string' ? b.why : '' }));
  if (broken.some((b) => !b.n)) return undefined;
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

/** The alarm row of an answered asking goes with its talk. */
function dropRow(file, id) {
  const dir = path.dirname(path.dirname(file));
  const order = path.join(dir, 'order.json');
  if (fs.existsSync(order)) {
    changeRows(order, path.basename(dir), id, () => null);
  }
}

const UNREAD = 'the check against the client\'s wishes gave no answer that '
  + 'can be read';

/** The judge's answer by `ask()`, read by `read`; where none comes, the
 * piece is held and this throws. */
export async function askJudge({ file, mark, ask, read, now }) {
  const at = now ?? (() => new Date().toISOString());
  const id = `wish-judge/${mark.slice(-40)}`;
  const store = file && keeper(file, id);
  const filed = store?.get();
  let talk = filed;
  if (!talk) {
    const r = await talkRules();
    talk = r.marketingTalkOpen({ id, client: 'us', channel: 'wish-check',
      opener: SEATS.writer, to: SEATS.judge,
      event: 'answerer',
      question: 'A piece waits to be checked against the client\'s '
        + 'standing wishes.' }, at());
  } else if (silentHeld(talk)) {
    if (!due(talk, at())) {
      throw new Error(`${UNREAD}: the piece is held and asked again later`);
    }
    talk = woken(talk, at());
  }
  if (!store) {
    const got = read(await ask());
    if (got === undefined) throw new Error(UNREAD);
    return got;
  }
  // a first asking that is answered leaves no talk behind
  let asked = 0;
  const got = await askUntil(talk, SEATS.judge, ask, read, () => {
    if (filed || asked++ > 0) store.put(talk);
  });
  if (got === undefined) {
    const { marketingTalkHold } = await import(
      '../../packages/engine/src/marketing/talk-asked.ts');
    talk = marketingTalkHold(talk, SEATS.judge,
      `${SEATS.judge} gave no readable answer.`, at(), true);
    store.put(talk);
    throw new Error(UNREAD);
  }
  if (store.get()) {
    store.drop();
    dropRow(file, id);
  }
  return got;
}
