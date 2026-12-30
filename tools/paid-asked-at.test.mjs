// What the door holds is found by the place that counts the takes, whatever
// label the ask itself went under.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/gate-testkit.mjs';
import { paidCall, releasePaid } from './lib/paid-call.mjs';
import { askedAt, paidJobsDir } from './lib/paid-jobs.mjs';
import { atPiece, atPlace } from './lib/paid-place.mjs';

const ask = (key, piece) => paidCall({ jobs: paidJobsDir(), key, piece,
  kind: 'json', look: async () => ({ state: 'working' }),
  send: async () => ({ job: { id: 'r' } }) });

test('a record under its own label is found by the take that asked',
  async () => {
    process.env.MARKETING_PAID_JOBS = fs.mkdtempSync(path.join(os.tmpdir(),
      'asked-at-'));
    await atPlace('job:picture:1', () => ask('a1', 'p1 cover'));
    await atPlace('job:picture:2', () => atPiece('logo/x/1',
      () => ask('b2', 'logo/x/1#1')));
    assert.equal(askedAt('job:picture:1'), true);
    assert.equal(askedAt('job:picture:2'), true);
    assert.equal(askedAt('job:picture:3'), false);
  });

test('a place is matched whole: not a part of another name', async () => {
  process.env.MARKETING_PAID_JOBS = fs.mkdtempSync(path.join(os.tmpdir(),
    'asked-at-'));
  await atPlace('j1:step:ab', () => ask('c3', 'x'));
  await atPlace('j1:step:11', () => ask('d4', 'y'));
  assert.equal(askedAt('j1:step:a'), false);
  assert.equal(askedAt('j1:step:1'), false);
  assert.equal(askedAt('j1:step:ab'), true);
});

test('a record that cannot be read is not "nothing": it stops', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asked-at-'));
  process.env.MARKETING_PAID_JOBS = dir;
  fs.writeFileSync(path.join(dir, 'ee.json'), '{"at":');
  assert.throws(() => askedAt('j1:step:1'), /cannot be read/);
});

test('a released record still names its place', async () => {
  process.env.MARKETING_PAID_JOBS = fs.mkdtempSync(path.join(os.tmpdir(),
    'asked-at-'));
  await atPlace('j1:step:2', () => paidCall({ jobs: paidJobsDir(), key: 'f9',
    piece: 'x', kind: 'json', look: async () => ({}),
    send: async () => ({ state: 'refused', why: 'no', no: { message: 'no' } }),
  }));
  releasePaid('paid:f9', paidJobsDir());
  assert.equal(askedAt('j1:step:2'), true);
});
