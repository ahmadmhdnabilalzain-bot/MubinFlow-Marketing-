// What the door holds is found by the place that counts the takes, whatever
// label the ask itself went under.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/gate-testkit.mjs';
import { paidCall } from './lib/paid-call.mjs';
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
