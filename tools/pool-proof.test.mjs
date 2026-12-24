// The owner's step 4: proof from records that agents get the pool and
// use it. The door records what a call carried and cut; the measure
// says proved only for words of a given file seen in the work.
import './lib/open-hold-for-tests.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assemble, packIds, recordOf, REPO }
  from './lib/model-door.mjs';
import { packOwners } from './lib/knowledge-pool.mjs';
import { packOf, SHARED } from './lib/pool-retrieve.mjs';
import { measure, poolTexts } from './lib/pool-proof.mjs';
import { RECORD } from './lib/pool-proof-record-files.mjs';
import { namedOfCall } from './lib/pool-proof-records.mjs';
import { uniqueShingles, usedFiles, verdictOf }
  from './lib/pool-proof-used.mjs';
import { jobCover } from './lib/pool-proof-jobs.mjs';

test('a call records the files it carried, whole or in part', () => {
  const k = assemble('copywriter', REPO, { service: 'website',
    query: 'write the landing page headline and offer' });
  const c = recordOf(k).pool.carried;
  assert.ok(c.whole.length > 0, 'whole files listed');
  for (const why of Object.values(c.part)) assert.ok(why.length > 0);
  assert.ok(Object.values(c.part).some((w) => w.startsWith('passage')));
});

test('a file is used only for words of its own, not of the task', () => {
  const pool = new Map([
    ['a.md', 'never promise a ranking position to any client at all'],
    ['b.md', 'plain words shared by two files of the pool today']]);
  pool.set('c.md', pool.get('b.md'));
  const only = uniqueShingles(pool);
  const work = 'We never promise a ranking position to any client. '
    + 'plain words shared by two files of the pool today';
  assert.deepEqual(usedFiles(['a.md', 'b.md'], work, '', only),
    [['a.md', 'never promise a ranking position to']]);
  assert.deepEqual(usedFiles(['a.md'], work, work, only), []);
});

test('the verdict never guesses', () => {
  assert.equal(verdictOf({ reached: 0, used: 0 }), 'no real record');
  assert.equal(verdictOf({ reached: 3, used: 0 }),
    'reached but not seen used');
  assert.equal(verdictOf({ reached: 3, used: 1 }), 'proved');
});

test('the smallest set of jobs covers every agent a job can', () => {
  const got = jobCover({ x: ['a', 'b'], y: ['b'], z: ['c'] },
    ['a', 'b', 'c', 'd']);
  assert.deepEqual(got.jobs.map((j) => j.job), ['x', 'z']);
  assert.deepEqual(got.uncovered, ['d']);
});

test('a seat holds the external packs its agent file lists', () => {
  const ids = packIds(REPO, 'graphic-designer');
  assert.ok(ids.includes('external/_bridge'), ids.join());
  assert.ok(ids.includes('taste'));
  assert.ok(packOwners(REPO)['external/_bridge']
    .includes('graphic-designer'));
  assert.equal(packOf('skills/external/_bridge/SKILL.md'),
    'external/_bridge');
  assert.equal(packOf('skills/taste/SKILL.md'), 'taste');
});

test('every file is in retrieval or a named record', () => {
  const m = measure(REPO);
  assert.deepEqual(m.noSeat.filter((f) => !RECORD[f]), []);
  for (const why of Object.values(RECORD)) assert.ok(why.length > 20);
});

test('every pack file has a seat that lists its pack', () => {
  const agents = fs.readdirSync(path.join(REPO, 'agents'));
  const held = new Set(agents.flatMap((a) => packIds(REPO, a)));
  const none = [...poolTexts(REPO).keys()].map(packOf)
    .filter((p) => p && !held.has(p) && !SHARED.includes(p));
  assert.deepEqual([...new Set(none)], []);
});

test('a checked claim that shows in the work counts as used', () => {
  assert.deepEqual(namedOfCall({ pool: { worked: [
    { file: 'a.md', is: 'checked', shown: true },
    { file: 'b.md', is: 'checked', shown: false },
    { file: 'c.md', is: 'not sent', shown: false }] } }),
  { shown: ['a.md'], unshown: ['b.md'], false: ['c.md'] });
});
