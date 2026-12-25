// The reviewer before approval: one planted weak page is refused with the
// page, the point and what was seen; one as good as the references passes
// and its verdict is filed. The judge and the walks are stand-ins.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pageReferences, pageReviewDue, pageReviewStep }
  from './lib/page-review.mjs';
import { barFor } from './lib/sector-bar.mjs';
import { POINTS } from './lib/page-review-verdict.mjs';

const PIC = path.join(os.tmpdir(), 'page-review-sheet.jpg');
fs.writeFileSync(PIC, 'sheet');
const sheets = { main: [PIC], phone: [PIC] };
const frames = (row, studies) => studies.filter((s) => s.store)
  .map((s) => ({ name: s.store, sheets }));

function order(over = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review-'));
  fs.mkdirSync(path.join(dir, 'build'));
  fs.writeFileSync(path.join(dir, 'build', 'index.html'),
    '<h1>Run your brokerage from one place</h1><p>Words.</p>');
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
const asker = (ours, set) => async (q) => {
  if (q.step === 'rubric') return { text: set.rubric, costUsd: 0.1,
    model: 'judge-test' };
  const letters = /websites, ([A-Z, ]+), each/.exec(q.task)[1].split(', ');
  const mine = set.ourLetter(q.files, letters);
  return { costUsd: 0.2, model: 'judge-test', text: JSON.stringify({
    sites: Object.fromEntries(letters.map((l) => [l,
      site(l === mine ? ours : 6)])) }) };
};

const DEFS = (await import('./lib/cd-judge.mjs'))
  .aspectsAsked('page', []);
const rubric = JSON.stringify({ scores: Object.fromEntries(DEFS.map(
  (a) => [a, 9])), critique: Object.fromEntries(DEFS.map((a) => [a,
  { visual: 'the screens', copy: 'the heading', critique: 'clear' }])),
template: { yes: false, reason: 'its own layout' },
notes: { concept: 'keep', copy: 'keep', art: 'keep' } });

/** Ours is the one letter whose files are the walk we were given. */
const run = async (file, ours) => {
  const filed = [];
  const mine = path.join(os.tmpdir(), 'page-review-ours.jpg');
  fs.writeFileSync(mine, 'ours');
  const ourLetter = (files) => files.find((f) => f.bytes.toString()
    === 'ours').name.split('-')[1];
  const done = await pageReviewStep({ file, jobNumber: 'C-1-J1', deps: {
    frames, jobsRoot: path.dirname(file), walk: async () => ({
      main: [mine], phone: [mine] }),
    ask: asker(ours, { rubric, ourLetter }),
    fileVerdict: async (...a) => filed.push(a) } });
  return { done, filed, order: JSON.parse(fs.readFileSync(file, 'utf8')) };
};

test('software has at least three references', () => {
  assert.ok(pageReferences(barFor({ sector: 'software' }),
    { frames }).got.length >= 3);
});

test('a sector short of pictures is filled from another', () => {
  const bar = barFor({ sector: 'software' });
  const short = (row, studies) => (row === bar.row.id
    ? frames(row, studies).slice(0, 1) : frames(row, studies));
  const got = pageReferences(bar, { frames: short });
  assert.ok(got.got.length >= 3);
  assert.ok(got.missing.length > 0);
});

test('with no pictures on file it says so and asks nothing', async () => {
  const done = await pageReviewStep({ file: order(), jobNumber: 'J',
    deps: { frames: () => [], ask: () => assert.fail('asked') } });
  assert.match(done.message, /0 reference\(s\) are on file, at least 3/);
});

test('a weak page is refused: page, point and what was seen', async () => {
  const { done, filed, order: kept } = await run(order(), 3);
  assert.equal(done.ok, false);
  assert.match(done.returns[0], /^page home, \w+ \(3 against 6\): the first/);
  assert.equal(kept.visualFloor[0].outcome, 'fail');
  assert.equal(filed.length, 1);
  assert.equal(pageReviewDue(kept), true);
});

test('a page at or above every reference passes, once', async () => {
  const file = order();
  const { done, order: kept } = await run(file, 9);
  assert.deepEqual(done, { ok: true });
  assert.equal(kept.visualFloor[0].version, 'v1');
  assert.equal(kept.visualFloor[0].basis, 'bar');
  assert.equal(pageReviewDue(kept), false);
});

test('on our own site the owner looks: no review', () => {
  assert.equal(pageReviewDue({ judgeBy: 'owner', ownSite: true,
    records: [{ artifact: 'website-build', buildDir: 'b' }] }), false);
});
