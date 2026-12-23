// A rerun after a round whose takes all failed judges the takes already
// paid for again; it buys none of them a second time.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { shootJudged, takeFiles } = await import('./lib/people-shoot.mjs');

test('a failed round\'s paid takes are reused, not bought again',
  async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'takes-'));
    const bought = [];
    let believed = false;
    const make = (name) => async () => { bought.push(name);
      return { bytes: Buffer.from(name), costUsd: 1 }; };
    const run = () => shootJudged({ first: make('first'),
      change: make('change'), fresh: make('fresh'),
      faceless: make('faceless'), files: takeFiles(dir, 'shot'),
      judge: async () => ({ believed, change: 'waxy' }) });
    await assert.rejects(run(), /no take reads/);
    const first = bought.length;
    await assert.rejects(run(), /no take reads/);
    assert.equal(bought.length, first);
    believed = true;
    const got = await run();
    assert.equal(bought.length, first);
    assert.equal(got.costUsd, 0);
  });
