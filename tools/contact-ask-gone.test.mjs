// An unanswered ask removed while another run is about to wake it stays
// removed: a copy read earlier is never written back. USD 0.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { askWaits, holdAsk } from './lib/contact-ask.mjs';

test('a removed ask is not brought back by the wake', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 1) });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ask-gone-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"orderId":"o1"}');
  await holdAsk({ file, jobNumber: 'J-1' }, { kind: 'audit',
    seat: 'cro-specialist', message: 'no answer' });
  t.mock.timers.tick(11 * 60_000);
  const read = fs.readFileSync;
  let seen = 0;
  fs.readFileSync = (f, ...a) => {
    const out = read(f, ...a);
    // the answer comes, from another run, just after this run has looked
    if (f === file && (seen += 1) === 1) {
      const { contactTalks: _gone, ...rest } = JSON.parse(String(out));
      fs.writeFileSync(file, JSON.stringify({ ...rest, contactTalks: [] }));
    }
    return out;
  };
  try { askWaits({ file, jobNumber: 'J-1' }); } finally {
    fs.readFileSync = read;
  }
  assert.deepEqual(JSON.parse(read(file, 'utf8')).contactTalks, []);
});
