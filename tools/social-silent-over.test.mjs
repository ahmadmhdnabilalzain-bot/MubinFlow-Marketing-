// An order delivered: a paid ask left waiting for a silent seat is asked
// by nobody again, so its row goes; any other row stays.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { askedRowsOver, heldMake } from './lib/social-held.mjs';

test('at delivery the waiting asks of the job lose their rows', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'over-'));
  const row = (matter) => ({ kind: 'held', order: 'INT-o', matter,
    seat: 'copywriter', why: 'silent', at: '2027-01-01T00:00:00Z' });
  const file = path.join(dir, 'held.json');
  fs.writeFileSync(file, JSON.stringify([row('answer social-write 1a2b'),
    row('answer social-people 3c4d'), row('p1/age-9f')]));
  askedRowsOver(dir);
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8'))
    .map((r) => r.matter), ['p1/age-9f']);
  askedRowsOver(path.join(dir, 'no-such-job'));
});


test('a make stopped by a silence is thrown on, not held', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'over-'));
  fs.writeFileSync(path.join(dir, 'order.json'), '{"jobNumber":"INT-o"}');
  fs.writeFileSync(path.join(dir, 'held.json'), JSON.stringify([{
    kind: 'held', order: 'INT-o', matter: 'answer social-write 1a2b',
    seat: 'copywriter', why: 'silent', at: '2027-01-01T00:00:00Z' }]));
  await assert.rejects(heldMake(dir, 'INT-o', async () => {
    throw Object.assign(new Error('waits'), { held: true,
      noAnswer: true });
  }), { noAnswer: true });
});
