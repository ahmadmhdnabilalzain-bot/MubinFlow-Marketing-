// Review of the pool-use proof: what counts as reached and as used.
import './lib/open-hold-for-tests.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { carriedOf } from './lib/door-carried.mjs';
import { checkClaims } from './lib/worked-from.mjs';
import { jobOf } from './lib/pool-proof-records.mjs';
import { uniqueShingles, usedInJobs } from './lib/pool-proof-used.mjs';
import { notes } from './lib/pool-proof-notes.mjs';
import { judgeRow, measure, openTo, poolTexts } from './lib/pool-proof.mjs';
import { packIds, REPO } from './lib/model-door.mjs';
import { packOf } from './lib/pool-retrieve.mjs';

test('a file whose text is not sent is not carried', () => {
  const got = carriedOf({ root: '.', files: [], lean: false, mods: [
    { text: '', m: { files: ['a.md'], inline: 'whole' } }] });
  assert.deepEqual(got, { whole: [], part: {} });
});

test('a claimed rule must show as whole words', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'review-'));
  fs.writeFileSync(path.join(root, 'a.md'),
    'Keep 5 per cent in hand.\n');
  const [got] = checkClaims([{ file: 'a.md',
    rule: 'Keep 5 per cent in hand' }], { root,
    carried: { whole: ['a.md'], part: {} },
    work: 'We hold 15 percent and 25 per cent in handover.' });
  assert.equal(got.shown, false);
});

test('words count only in the job where the file reached', () => {
  const words = 'never promise a ranking position to any client';
  const only = uniqueShingles(new Map([['a.md', words]]));
  const jobs = new Map([
    ['one', { reached: new Set(['a.md']), work: [], told: [] }],
    ['two', { reached: new Set(), work: [words], told: [] }]]);
  assert.deepEqual(usedInJobs(jobs, only), []);
  jobs.get('one').work.push(words);
  assert.equal(usedInJobs(jobs, only)[0][0], 'a.md');
});

test("an order's internal calls belong to that order", () => {
  assert.equal(jobOf('/r/jobs/internal/INT-x-1/usage.jsonl', '/r'), 'x-1');
  assert.equal(jobOf('/r/jobs/x-1/docs/a.json', '/r'), 'x-1');
});

test('the report words are all words', () => {
  for (const l of [...notes.head, ...notes.tail]) {
    assert.equal(typeof l, 'string', String(l));
  }
});

test("a seat's claim alone never proves", () => {
  const row = { whole: new Set(['a.md']), part: new Map(), jobs: new Map(),
    named: { shown: new Set(['a.md']) } };
  const got = judgeRow(row, new Map());
  assert.deepEqual(got.used, []);
  assert.deepEqual(got.named, ['a.md']);
  assert.equal(got.verdict, 'reached but not seen used');
});

test('a part-sent file is claimed only from what was sent', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'review-'));
  fs.writeFileSync(path.join(root, 'a.md'),
    'Send the draft on Monday.\nNever promise a ranking to anyone.\n');
  const carried = { whole: [], part: { 'a.md': 'passage L1-1' } };
  const check = (rule, sent) => checkClaims([{ file: 'a.md', rule }],
    { root, carried, work: '', sent })[0].is;
  const sent = '### a.md#L1-1\nSend the draft on Monday.';
  assert.equal(check('Send the draft on Monday', sent), 'checked');
  assert.equal(check('Never promise a ranking to anyone', sent),
    'rule not sent');
  assert.equal(check('Send the draft on Monday', undefined),
    'rule not sent');
});

test('every file a seat holds has a road to the door', () => {
  const road = openTo(REPO).all;
  const agents = measure(REPO).agents.map((a) => a.id);
  const held = new Set(agents.flatMap((a) => packIds(REPO, a)));
  assert.deepEqual([...poolTexts(REPO).keys()]
    .filter((f) => held.has(packOf(f)) && !road.has(f)), []);
});
