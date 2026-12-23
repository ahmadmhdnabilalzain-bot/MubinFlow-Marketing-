// CI runs every journey, in shards that each end inside the job limit,
// and ends by naming each skipped test with its reason.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { lines, skips } from './journeys-skips.mjs';

const report = (names) => ({ testResults: [{ name: '/x/tests/journeys/a.ts',
  assertionResults: names.map((n) => ({ fullName: n, status: 'skipped' }))
    .concat({ fullName: 'ran', status: 'passed' }) }] });

test('each skip is listed with its reason', () => {
  const found = skips(report(['j PARKED (LEDGER 1a): no form yet',
    'live (skipped unless X=1: real doors) runs']));
  assert.equal(found.length, 2);
  assert.equal(found[0].reason, 'PARKED (LEDGER 1a): no form yet');
  assert.match(found[1].reason, /^skipped unless X=1/);
  assert.match(lines(found)[1], /tests\/journeys\/a\.ts/);
});

test('a skip with no reason is caught', () => {
  assert.equal(skips(report(['just skipped']))[0].reason, null);
  assert.deepEqual(lines([]), ['no journey test was skipped']);
});

test('the workflow runs every journey in shards on pull requests', () => {
  const ci = fs.readFileSync('.github/workflows/check.yml', 'utf8');
  const job = ci.slice(ci.indexOf('\n  journeys:\n'));
  const shards = /shard: \[([\d, ]+)\]/.exec(job)[1].split(',').length;
  assert.match(job, new RegExp(`--shard=\\$\\{\\{ matrix.shard }}/${shards}`));
  assert.match(job, /vitest\.journeys\.config\.ts/);
  assert.match(job, /uses: \.\/\.github\/actions\/checks-setup/);
  assert.match(job, /journeys-skips\.mjs/);
  assert.match(ci, /^on:\n {2}pull_request:/m);
});
