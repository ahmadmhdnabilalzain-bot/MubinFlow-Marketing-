// A new build of a refused page that shows nothing new (lib/page-seen.mjs).
// The same code: it goes back to the maker as "nothing changed", with
// nobody asked. Code that differs while nothing measured shows: the
// reviewer who refused is asked once, with the lines that differ beside
// the page, and decides; a silent one is asked again on the one clock, and
// the Account Manager is told by one row.
import fs from 'node:fs';
import { codeLines, figuresOf } from './page-seen-code.mjs';
import { fileHeld, rowGone } from './held-file.mjs';
import { readOrderFile as readOrder, writeOrderFile as writeOrder }
  from './hand-edit.mjs';
import { buildRecordOf } from './build-folder.mjs';
import { buildSystem } from '../media-review.mjs';
import { dueAfter } from './talk-due.mjs';
import { buildMark, buildOfMark, refusedMarks, lookNow }
  from './page-review-talk.mjs';

const REVIEWER = 'creative-director';
const MET = 'Answer with JSON only: {"met": true or false, "words": "why, '
  + 'in your own words"}.';
const SAME = 'nothing changed: the code of the pages is what was refused';

const lookOf = (mark) => mark.split('+')[0];

const answerIn = (text) => {
  let o;
  try { o = JSON.parse(/\{[\s\S]*\}/.exec(text)[0]); } catch { return null; }
  const words = typeof o.words === 'string' ? o.words.trim() : '';
  return typeof o.met === 'boolean' && /[\p{L}\p{N}]/u.test(words)
    ? { met: o.met, words } : null;
};

/** True where a silent reviewer's time to be asked again has come. */
function due(times, at) {
  if (!times.length) return true;
  const since = (x) => (Date.parse(x) - Date.parse(times[0])) / 60_000;
  let n = 0;
  if (times.length > 1) {
    while (dueAfter(n) <= since(times.at(-1))) n += 1;
  }
  return since(at) >= dueAfter(n);
}

const filed = (file, tag, more) => {
  const order = readOrder(file);
  writeOrder(file, { ...order, pageAsks: { ...order.pageAsks,
    [tag]: { ...order.pageAsks?.[tag], ...more } } });
};

/** The lines the reviewer is shown, or null where the build is to be
 * reviewed as changed: a figure or link differs, or not all could be shown
 * (a yes on part of a change is no yes). */
async function toShow(ctx, order, was) {
  const now = await lookNow(ctx, order);
  const before = await buildOfMark(ctx, order, (m) => m === was.mark);
  if (!before) return null;
  if (figuresOf(before.code.text) !== figuresOf(now.code.text)) return null;
  const lines = codeLines(before.code.text, now.code.text);
  return lines.complete ? { now, lines: lines.text } : null;
}

/** The reviewer's one answer on `tag`; null while it has none. */
async function asked({ ctx, tag, was, ask, show }) {
  const { file, jobNumber } = ctx;
  const order = readOrder(file);
  const had = order.pageAsks?.[tag] ?? {};
  if (had.answer) return had.answer;
  const at = new Date().toISOString();
  const silent = had.silent ?? [];
  const matter = `page-review:${jobNumber}:code`;
  if (due(silent, at)) {
    const { now, lines } = show;
    const files = Object.entries(now.views)
      .filter(([k, v]) => v.shot && /@(1440|390)$/.test(k)).slice(0, 6)
      .map(([k, v]) => ({ name: `now ${k}.png`,
        bytes: fs.readFileSync(v.shot) }));
    let text = '';
    try {
      text = (await ask(REVIEWER, { step: 'met', files,
        system: `${buildSystem(REVIEWER).text}\n\n${MET}`,
        task: `--- what you refused it for ---\n${was.why}\n--- the lines of `
          + `code that differ; nothing measured on the page does ---\n${lines}`
          + '\nDoes the page as it now is meet what you asked?' })).text;
    } catch (e) {
      console.log(`PAGE REVIEW the reviewer: ${e.message}`);
    }
    const answer = answerIn(text);
    if (answer) {
      filed(file, tag, { answer });
      rowGone(file, matter);
      return answer;
    }
    filed(file, tag, { silent: [...silent, at] });
  }
  fileHeld(file, { order: jobNumber, matter, seat: REVIEWER,
    why: 'the page is held: the reviewer has not answered on a build whose '
      + 'code differs and shows nothing' });
  return null;
}

/** For a new build record: null where the full review is due; else
 * { result } of the step, or { seen }, the reviewer's answer taken as this
 * build's review. */
export async function nothingShows(ctx, order, ask) {
  const refused = refusedMarks(order);
  if (!refused.length) return null;
  const tag = await buildMark(ctx, order);
  if (refused.some((r) => r.mark === tag)) {
    return { result: { ok: false, returns: [SAME] } };
  }
  const was = refused.findLast((r) => lookOf(r.mark) === lookOf(tag));
  if (!was) return null;
  const show = await toShow(ctx, order, was);
  if (!show) return null;
  const got = await asked({ ctx, tag, was, ask, show });
  if (!got) {
    return { result: { ok: false, code: 'not-connected',
      message: 'page review: held: the reviewer has not answered' } };
  }
  const outcome = got.met ? 'pass' : 'fail';
  return { seen: { record: buildRecordOf(order).stamp, outcome,
    at: new Date().toISOString(), returns: [got.words], words: got.words,
    ...(got.met && { met: true }) } };
}
