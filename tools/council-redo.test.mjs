// LEDGER 4py: a council runs again after an amendment it has not seen;
// the old record and what came from it are kept, not deleted.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  councilAgain, councilStale, keepSuperseded, withoutCouncil,
} from './lib/council-redo.mjs';

const order = (extra = {}) => ({ amendments: [{ said: 'a' }],
  records: [{ artifact: 'client-brief' }, { artifact: 'council-record' },
    { artifact: 'website-concept' }, { artifact: 'concept-preview' }],
  awaiting: [{ artifact: 'website-concept' }],
  signed: ['client-brief', 'council-record'],
  councilRun: { file: 'x' }, ...extra });

test('stale only with an amendment the council has not seen', () => {
  assert.equal(councilStale(order()), true);
  assert.equal(councilStale(order({ councilAmendments: 1 })), false);
  assert.equal(councilStale({ amendments: [{}], records: [] }), false);
});

test('the council and what came from it go; the brief stays', () => {
  const { order: o, gone } = withoutCouncil(order(), 'T');
  assert.deepEqual(o.records.map((r) => r.artifact), ['client-brief']);
  assert.deepEqual(o.signed, ['client-brief']);
  assert.equal(o.councilRun, undefined);
  assert.equal(gone.length, 3);
  assert.equal(o.remakes.length, 3);
});

test('the removed records are kept in the superseded folder', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cr-'));
  const f = path.join(dir, 'doc.json');
  fs.writeFileSync(f, '{}');
  const stem = keepSuperseded(path.join(dir, 's'),
    [{ artifact: 'website-concept', files: [f] }], 'T');
  assert.ok(fs.existsSync(`${stem}.records.json`));
  assert.ok(fs.existsSync(`${stem}.website-concept.json`));
});

test('--remake runs the council again with nothing unseen (4rf)', () => {
  const o = order({ councilAmendments: 1 });
  assert.equal(councilAgain(o, {}), false);
  assert.equal(councilAgain(o, { remake: true }), true);
  assert.equal(councilAgain({ records: [] }, { remake: true }), false);
});
