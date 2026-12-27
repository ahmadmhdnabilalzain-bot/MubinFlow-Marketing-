// The page review's stand-ins: one order, its pictures and its seats.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { lifting } from './had-testkit.mjs';
import { pageReviewStep } from './page-review.mjs';
import { POINTS } from './page-review-verdict.mjs';

const PIC = path.join(os.tmpdir(), 'page-review-sheet.jpg');
fs.writeFileSync(PIC, 'sheet');
const sheets = { main: [PIC], phone: [PIC] };
export const frames = (row, studies) => studies.filter((s) => s.store)
  .map((s) => ({ name: s.store, sheets }));

export function order(over = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review-'));
  fs.mkdirSync(path.join(dir, 'build'));
  fs.writeFileSync(path.join(dir, 'build', 'index.html'),
    '<meta charset="utf-8"><h1>Run your brokerage from one place</h1>'
    + '<p>Words.</p>');
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'r1', client: 'a-shop',
    sector: 'software', records: [{ artifact: 'website-build',
      kind: 'make', buildDir: 'build' }], ...over }));
  return file;
}

const EXTRA = ['copy', 'icons', 'texture', 'forms'];
const site = (n) => ({ originality: n, points: Object.fromEntries(
  [...POINTS, ...EXTRA].map((p) => [p, { score: n, page: 'home',
    seen: 'the first screen as it was walked' }])) });

/** A judge scoring our letter `ours` and every other one 6. */
const asker = (ours, set, talk) => async (q) => {
  // every page shown: all right, unless the test's own seat says else
  if (q.step === 'pages') {
    return talk?.pages ? talk.pages(q) : { costUsd: 0, model: 'judge-test',
      text: '{"met":true,"words":"Right."}' };
  }
  if (talk && ['rule', 'have', 'met'].includes(q.step)) {
    return talk.door(q);
  }
  if (q.step === 'rubric') return { text: set.rubric, costUsd: 0.1,
    model: 'judge-test' };
  const letters = /websites, ([A-Z, ]+), each/.exec(q.task)[1].split(', ');
  const mine = set.ourLetter(q.files, letters);
  return { costUsd: 0.2, model: 'judge-test', text: JSON.stringify({
    sites: Object.fromEntries(letters.map((l) => [l,
      site(l === mine ? ours : 6)])) }) };
};

const DEFS = (await import('./cd-judge.mjs'))
  .aspectsAsked('page', []);
const rubric = JSON.stringify({ scores: Object.fromEntries(DEFS.map(
  (a) => [a, 9])), critique: Object.fromEntries(DEFS.map((a) => [a,
  { visual: 'the screens', copy: 'the heading', critique: 'clear' }])),
template: { yes: false, reason: 'its own layout' },
notes: { concept: 'keep', copy: 'keep', art: 'keep' } });

/** The step's context. Ours is the one letter whose files are the walk
 * we were given; `filed` takes the verdicts filed. */
export function contextFor(file, ours, talk, filed = []) {
  const mine = path.join(os.tmpdir(), 'page-review-ours.jpg');
  fs.writeFileSync(mine, 'ours');
  const ourLetter = (files) => files.find((f) => f.bytes.toString()
    === 'ours').name.split('-')[1];
  return { file, jobNumber: 'C-1-J1', deps: {
    frames, jobsRoot: path.dirname(file), walk: async () => ({
      main: [mine], phone: [mine] }),
    ask: asker(ours, { rubric, ourLetter }, talk),
    fileVerdict: async (...a) => filed.push(a) } };
}

export const run = async (file, ours, talk) => {
  const filed = [];
  const done = await pageReviewStep(contextFor(file, ours, talk, filed));
  return { done, filed, order: JSON.parse(fs.readFileSync(file, 'utf8')) };
};

const ruledText = (task) => (task.includes('--- the ruling')
  ? JSON.stringify({ confirmed: seats.yes, words: 'I have it.' })
  : '{"stands":true,"words":"It stands."}');

/** The talk's seats: the manager lets it stand; `yes`: both confirm; asked
 * to name the faults of what stands, both name each as `kind`: hard unless a
 * test says otherwise. */
export const seats = { yes: false, kind: 'defect', door: async ({ task }) => ({
  costUsd: 0, model: 'judge-test',
  text: lifting(task, seats.kind) ?? ruledText(task) }) };
