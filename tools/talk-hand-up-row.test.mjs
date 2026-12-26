// The held row of a talk says how often it went up past a silent manager
// (LEDGER 5dp), one row over every run.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import './lib/ts-load.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseFile } from './lib/talk-release.mjs';
import { LATER, settle } from './lib/talks.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const silent = async () => '';

test('one row, raised at each hand-up, over restarts', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'up-'));
  const order = path.join(dir, 'order.json');
  fs.writeFileSync(order, JSON.stringify({ jobNumber: 'WL-15' }));
  const file = path.join(dir, 'talks.json');
  const spec = { id: 'open-talk:p1', channel: 'open-talk',
    opener: 'copywriter', answerer: 'graphic-designer', about: 'x',
    answer: 'y', spent: true, material: () => 'the page', rule: silent,
    read: async () => LATER, again: async () => LATER,
    act: async () => LATER, have: async () => ({ words: '' }) };
  let talks = [];
  await settle(talks, spec).catch(() => {});
  await settle(talks, spec).catch(() => {});
  const seen = [];
  for (let n = 0; n < 9; n += 1) {
    await unfinished({ talks, save: () => {}, order: 'WL-15', matter: 'p1',
      file: order, rule: silent, material: spec.material,
      have: spec.have, act: spec.act }).catch(() => {});
    const rows = openRows(order, 'WL-15');
    assert.equal(rows.length, 1, `one row at wake ${n}`);
    seen.push(rows[0].handUp ?? 0);
    // the clock's wake, then a restart: only what is on file is kept
    fs.writeFileSync(file, JSON.stringify(talks));
    releaseFile(file, '', 'clock', undefined, [], true);
    talks = JSON.parse(fs.readFileSync(file, 'utf8'));
    await settle(talks, spec).catch(() => {});
  }
  const ups = talks[0].turns.filter((x) => x.text.endsWith(' rules it now.'));
  assert.ok(ups.length >= 1, 'the matter went up');
  assert.equal(seen[0], 0, 'no hand-up at the first silence');
  assert.equal(seen.at(-1), ups.length);
  assert.deepEqual(seen, [...seen].sort((x, y) => x - y));
});
