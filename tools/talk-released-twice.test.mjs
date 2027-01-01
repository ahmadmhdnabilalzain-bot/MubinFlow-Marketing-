// A released talk whose side asks twice after the release is held again;
// it must not fall out of the confirmation with nothing.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { ruled } from './lib/had-testkit.mjs';
import { atHome } from './lib/talk-home.mjs';
import { allJobs } from './lib/held-rows.mjs';
import { held, reopen } from './lib/talk-ruling.mjs';
import { settle } from './lib/talks.mjs';

const asks = JSON.stringify({ confirmed: false, words: 'Which line?' });
const spec = (talks) => ({ id: 't/1', channel: 'module-review',
  opener: 'quality-reviewer', answerer: 'web-developer', about: 'x',
  again: async () => 'the same', rule: async () => ruled('Keep it.'),
  material: () => 'the page under review',
  read: async () => ({ settled: false, words: 'Not mended.' }),
  have: async () => asks, talks });

test('a side that keeps asking is never held by a count', async (c) => {
  c.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  // homed, as every road's list is
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'twice-'));
  const talks = atHome([], { dir, job: 'INT-x' });
  const rows = () => JSON.parse(fs.readFileSync(path.join(dir, 'held.json')));
  const asked = () => talks[0].calls.filter((x) => x.by === spec().opener)
    .length;
  // who is told: the account manager, by one row the clock comes back to
  const told = () => {
    assert.ok(!held(talks[0]));
    assert.notEqual(talks[0].state, 'confirmed');
    assert.deepEqual(rows().map((r) => [r.matter, r.to, r.clock]),
      [['t/1', 'account-manager', true]]);
  };
  await settle(talks, spec(talks));
  told();
  for (const min of [10, 60, 360, 720]) {
    const before = asked();
    c.mock.timers.tick(min * 60_000);
    await settle(talks, spec(talks));
    assert.equal(asked(), before + 1, `once at the next time, ${min}`);
    told();
  }
});

test('a new question every time stops at the manager\'s wait', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'twice-'));
  const talks = atHome([], { dir, job: 'INT-x' });
  let sides = 0;
  let rulings = 0;
  const more = { ...spec(talks),
    rule: async () => ruled(`Keep it, ${rulings += 1}.`),
    have: async () => JSON.stringify({ confirmed: false,
      words: `What of line ${sides += 1}?` }) };
  // three rulings are answered at once; the next question waits its time
  for (let run = 0; run < 3; run += 1) await settle(talks, more);
  assert.deepEqual([sides, rulings], [4, 3]);
  assert.notEqual(talks[0].state, 'confirmed');
});

// a live run with no jobs folder named still has one list to tell on
test('the list of all jobs is the repository\'s own by default', () => {
  const repo = path.resolve(import.meta.dirname, '..');
  assert.equal(allJobs({}), path.join(repo, 'jobs'));
  assert.equal(allJobs({ MF_JOBS_ROOT: '/x' }), '/x');
  assert.equal(allJobs({ NODE_TEST_CONTEXT: 'child' }), false);
  // the package and web suites run under vitest: no list there either
  assert.equal(allJobs({ VITEST: 'true' }), false);
});
