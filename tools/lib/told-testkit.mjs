// The roads whose talks live in a step's own record, each with a silent
// seat: { run, rows, job, calls } over a fresh folder. Stand-ins only.
import { walkThrow } from './walk-throws.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writerGate } from './arabic-talk.mjs';
import { copyTalk } from './copy-review-talk.mjs';
import { barTalk } from './film-bar-talk.mjs';
import { openRows } from './held-rows.mjs';
import { rowsAt } from './held-roads-testkit.mjs';
import { entries } from './interaction-index.mjs';
import { deps, scratch } from './interaction-testkit.mjs';
import { reviewTalk } from './picture-talk.mjs';
import { confirmArabic } from './site-arabic-confirm.mjs';
import { interactionStep } from './website-interaction.mjs';

export const JOB = 'J-7';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'told-'));
const RULED = JSON.stringify({ stands: true, words: 'Let it stand.' });
const NO = JSON.stringify({ stands: false, words: 'Not that.' });
const HAD = JSON.stringify({ confirmed: true, words: 'I have it.' });

/** An order file and its folder. */
export function orderAt() {
  const dir = tmp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, `{"orderId":"o1","jobNumber":"${JOB}"}\n`);
  return { dir, file };
}

/** `o.where`: 'order' or 'folder'; `o.silent`, `o.fine` flip the seats. */
export function gateRoad(o = { where: 'order', silent: true }) {
  const { dir, file } = orderAt();
  let calls = 0;
  const say = async (_role, move) => {
    calls += 1;
    if (move === 'have' && o.silent) return '';
    const read = o.fine ? { settled: true, words: 'It says it.', open: [] }
      : { settled: false, words: 'Not meant.',
        open: [{ id: 'h1', why: 'says another thing' }] };
    return { read: JSON.stringify(read), rule: RULED, have: HAD,
      mend: JSON.stringify({ lines: [{ id: 'h1', ar: 'نص' }] }) }[move];
  };
  const gate = async (lines) => ({ approved: true,
    lines: lines.map((l) => ({ ...l, ar: `${l.ar} .` })) });
  const run = writerGate(gate, () => ({ writer: 'copywriter', dir, say,
    job: JOB, piece: 'p', ...(o.where === 'order' && { order: file }) }));
  return { o, job: JOB, calls: () => calls, rows: () => openRows(file),
    run: () => run([{ id: 'h1', en: 'Offer', ar: 'عرض' }]) };
}

export function siteCopyRoad(o = { silent: true }) {
  const { dir, file } = orderAt();
  let calls = 0;
  const id = 'pages.0.text.ar.body';
  const seat = async ({ step }) => {
    calls += 1;
    if (step.startsWith('arabic-talk-confirm')) {
      return JSON.stringify(o.silent ? { settled: false, words: 'Not meant.',
        open: [{ id, why: 'another thing' }] }
        : { settled: true, words: 'Meant.', open: [] });
    }
    if (step.startsWith('arabic-talk-rule')) return RULED;
    if (step.startsWith('arabic-talk-have')) return o.silent ? '' : HAD;
    if (step.startsWith('arabic-talk-mend')) {
      return JSON.stringify({ lines: [{ id, ar: 'نص' }] });
    }
    return step.startsWith('gloss') ? JSON.stringify(
      { glosses: [{ key: 'home', gloss: 'Offer' }] }) : '{}';
  };
  const ctx = { order: {}, seat, file, jobNumber: JOB,
    pageGate: async (lines) => ({ approved: true, lines }),
    cacheDir: path.join(dir, 'cache') };
  const body = { pages: [{ path: '/', heading: 'Home',
    text: { en: { body: 'Offer' }, ar: { body: 'عرض' } } }] };
  return { o, job: JOB, calls: () => calls, rows: () => openRows(file),
    run: () => confirmArabic(ctx, { languages: ['en', 'ar'] },
      structuredClone(body)) };
}

export function filmBarRoad() {
  const { dir } = orderAt();
  let calls = 0;
  const record = { film: 'abc', recut: {}, talks: [], aspects: {} };
  const d = { barSay: async (_who, move) => {
    calls += 1;
    return move === 'rule' ? NO : '';
  } };
  const rows = () => ['people/held.json', 'held.json', 'order.json']
    .flatMap((f) => rowsAt(path.join(dir, f)));
  return { job: JOB, calls: () => calls, rows,
    run: () => barTalk({ record, dir, id: 'f1', job: JOB, shots: [],
      out: path.join(dir, 'f.mp4'), bar: { aspects: [{ id: 'sfx' }] },
      fault: () => 'thin', d, held: (w) => new Error(w), changed: false,
      save: async () => {} }) };
}

export function copyReviewRoad() {
  const { dir, file } = orderAt();
  const saved = path.join(dir, 'review.json');
  let calls = 0;
  const say = (text) => async () => { calls += 1; return text; };
  const fresh = { talks: [], open: { home: { points: 1, faults: ['thin'] } },
    refused: {}, rounds: { home: 3 } };
  const io = { home: { rows: file, job: JOB }, confirm: say(''),
    rule: say(NO), have: say(''), rewrite: say({ name: 'home' }),
    save: (now) => fs.writeFileSync(saved, JSON.stringify(now)) };
  return { job: JOB, calls: () => calls, rows: () => openRows(file),
    run: () => copyTalk(fs.existsSync(saved)
      ? JSON.parse(fs.readFileSync(saved, 'utf8'))
      : structuredClone(fresh), [{ name: 'home' }], io) };
}

export function interactionRoad(t) {
  const { ctx } = scratch(t);
  const d = deps(entries(), { review: () => ({ score: 70, adjustments: [
    { what: 'x', where: 'y', rule: 'z' }] }), rule: () => ({}) });
  return { job: 'INT-ix', calls: () => d.calls.length,
    rows: () => openRows(ctx.file), run: () => interactionStep(ctx, d) };
}

/** A silent ruling about a picture: the row names the step's job though
 * the order file holds none. */
export function pictureRoad() {
  const dir = tmp();
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"orderId":"o9","records":[]}\n');
  // a make names its picture file, as the flow's record does
  const MADE = { role: 'graphic-designer', files: [] };
  const drawn = path.join(dir, 'picture.png');
  fs.writeFileSync(drawn, 'png');
  MADE.files.push(drawn);
  let calls = 0;
  const ask = async (q) => {
    calls += 1;
    return { text: q.task?.includes('Rule on')
      || q.system?.includes('Rule on') ? NO : '' };
  };
  const ctx = { file, step: 'website-visuals', jobNumber: JOB,
    deps: { ask, jobsRoot: dir }, made: MADE };
  return { job: JOB, calls: () => calls, rows: () => openRows(file),
    run: async () => {
      for (const version of [1, 2, 3, 4]) {
        // a picture's version is the print of its bytes, a text
        await reviewTalk(ctx, { version: `print-${version}`, ok: false,
          points: ['soft'] })
          .catch(walkThrow);
      }
    } };
}
