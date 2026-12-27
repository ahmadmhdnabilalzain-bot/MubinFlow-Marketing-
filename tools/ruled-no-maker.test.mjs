// A ruled talk with no maker to call never ends silently: one row holds the
// ruling, the maker's name and the hand-in command. Over every file that
// takes the approval talks; one not listed here turns this red. USD 0.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { actOn } from './lib/approval-talks.mjs';
import { openRead, readHeard } from './lib/second-read.mjs';
import { sources } from './lib/talk-guard.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
/** Each caller and how a ruled talk of its road is met. */
const CALLERS = {
  'approval-run': 'its maker, else the hand-in row (ruled-approvals.test)',
  'approval-review': 'a step of approval-run: opens talks only',
  'approval-asks': 'reads which talk is open',
  'approval-same': 'reads which talk is open',
  'approvals-live': 'reads who makes a piece',
  'approval-back': 'a step of approval-run: without a maker it does nothing',
  'second-read': 'the row below',
};

/** The files under `dir` that take the approval talks. */
const takersIn = (dir) => sources(dir)
  .filter((f) => !/testkit|talk-probes|\.test\./.test(f))
  .filter((f) => /from '[./]*(lib\/)?approval-talks\.mjs'/
    .test(fs.readFileSync(f, 'utf8')))
  .map((f) => f.split('/').at(-1).replace('.mjs', ''));

test('every file that takes the approval talks has a case', () => {
  const planted = fs.mkdtempSync(path.join(os.tmpdir(), 'takers-'));
  fs.writeFileSync(path.join(planted, 'new-road.mjs'),
    "import { actOn } from './lib/approval-talks.mjs';\n");
  assert.deepEqual(takersIn(planted).filter((n) => !CALLERS[n]),
    ['new-road']);
  assert.deepEqual(takersIn(`${ROOT}tools`).filter((n) => !CALLERS[n]), []);
});

const WORDS = 'RULED: name the price on the first page.';

test('a ruled second read with no maker files one row', async () => {
  const order = { jobNumber: 'J1' };
  const ask = async (i) => (i.kind === 'rule'
    ? { stands: false, words: WORDS }
    : { confirmed: true, words: 'I have it.' });
  await openRead(order, 'sop', 'managing-director', 'operations-manager',
    'Cut it to one page.');
  const no = { settled: false, words: 'Still two pages.' };
  for (let n = 0; n < 5; n += 1) {
    await readHeard(order, 'sop', 'managing-director', no, ask);
  }
  const talk = order.talks.find((t) => t.stands === false);
  assert.ok(talk, 'no ruling was reached');
  const rows = (order.approvals ?? []).filter((r) => r.matter === talk.id);
  assert.equal(rows.length, 1, 'no row: the talk ends silently');
  assert.equal(rows[0].clock, true);
  for (const part of [WORDS, 'operations-manager', 'node ']) {
    assert.ok(rows[0].why.includes(part), `row lacks ${part}`);
  }
});

test('actOn with no maker and no place to say so fails aloud', async () => {
  await assert.rejects(async () => actOn({}, { id: 't', turns: [] }),
    /no maker/);
});
