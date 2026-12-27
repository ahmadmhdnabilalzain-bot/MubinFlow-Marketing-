// How the wish judge is read and asked. A pass is said, never assumed:
// an empty list of breaches and every wish put named as kept. Anything
// else that names no breach, a breach without words or a call that fails
// is no answer: asked three times, then held on the clock as a talk the
// judge is silent in, its row filed, and never filed as passed.
import path from 'node:path';
import { heldError } from './held-row.mjs';
import { tellHeld } from './people-takes.mjs';
import { changeRows, openRows } from './held-rows.mjs';
import { objectOf, saidWords } from './strict-answer.mjs';
import { heldFile } from './talk-say.mjs';
import { askHeld, orderDir } from './wish-ask.mjs';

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
  const { value: j, beside } = objectOf(String(text));
  // words beside the object may take back what it says
  if (!j || beside || !Array.isArray(j.broken)) return undefined;
  const broken = j.broken.map((b) => ({ n: wishNumber(b?.n, count),
    why: saidWords(b?.why) }));
  if (broken.some((b) => !b.n || !b.why)) return undefined;
  if (broken.length) return broken;
  const kept = new Set((Array.isArray(j.kept) ? j.kept : [])
    .map((n) => wishNumber(n, count)));
  return kept.size === count && !kept.has(undefined) ? [] : undefined;
}

const matterOf = (of) => `wish-judge/${of}`;
const dropRows = (file, job, of) => changeRows(path.join(orderDir(file),
  'order.json'), job, matterOf(of), () => null);

/** The newest version takes the piece over: the row of an older one goes,
 * so the new one is asked at once. `mark` is the version now judged, none
 * where it needs no judge. */
export function retire(file, job, of, mark) {
  const held = heldFile(file);
  const was = held.asked?.[of];
  if (was === mark) return;
  if (was !== undefined) dropRows(file, job, of);
  held.asked = { ...held.asked, [of]: mark };
  held.save();
}

/** A person stopped the piece: no more is asked, and the row says so. */
export function stopWish(file, job, { matter, by, words }) {
  const held = heldFile(file);
  held.stopped = { ...held.stopped, [matter]: { by, words } };
  held.save();
  // the judge may have passed and its row gone: a stop has a row too
  tellHeld(orderDir(file), matter, 'stopped', job, 'creative-director');
  changeRows(path.join(orderDir(file), 'order.json'), job, matter,
    ({ clock: _, ...row }) => ({ ...row,
      why: `Stopped by ${by}: ${words} The piece is not used; `
        + 'reply go-on to take it back' }));
}

/** The stop is taken back: the row goes, and the judge is asked again. */
export function goOn(file, job, { matter }) {
  const held = heldFile(file);
  const { [matter]: _, ...rest } = held.stopped ?? {};
  held.stopped = rest;
  held.save();
  changeRows(path.join(orderDir(file), 'order.json'), job, matter,
    () => null);
}

/** Throws, asking nothing, where a person stopped the piece. */
export function stoppedPiece(file, job, of) {
  if (!heldFile(file).stopped?.[matterOf(of)]) return;
  const row = openRows(path.join(orderDir(file), 'order.json'), job)
    .find((r) => r.matter === matterOf(of));
  throw Object.assign(heldError(row), { unread: 'wish-judge' });
}

/** The judge's breaches by `ask()`; where it gives no answer that can be
 * read, the piece is held and this throws. `file` holds the passes,
 * `job` names the order its row holds, `of` the piece. */
export async function askJudge({ file, job, of, ask, now }) {
  if (!file) {
    const got = await ask();
    if (got === undefined) {
      throw new Error('the check against the client\'s wishes gave no '
        + 'answer that can be read');
    }
    return got;
  }
  if (!(job && of)) {
    throw new Error('the wish check names no order or no piece');
  }
  return askHeld('wish-judge', { file, job, matter: matterOf(of),
    seat: 'creative-director', ask, now });
}
