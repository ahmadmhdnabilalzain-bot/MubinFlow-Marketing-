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

test('a side that asks twice after a release is held, not a crash',
  async () => {
    // homed, as every road's list is
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'twice-'));
    const talks = atHome([], { dir, job: 'INT-x' });
    await settle(talks, spec(talks));
    assert.ok(held(talks[0]), 'held before the release');
    talks[0] = reopen(talks[0], 'Ask again.');
    await settle(talks, spec(talks));
    assert.ok(held(talks[0]), 'held again after the release');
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
