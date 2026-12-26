// The business read carries what the client answered (audit of the
// order flow): a read that lists an answered field as `Not known:` is
// refused with the answer; one that states it passes.
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { carriedFaults, carriedText } from './lib/read-carry.mjs';
import { signedIntake } from './lib/intake-testkit.mjs';

function orderWith(floor) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'carry-'));
  const file = path.join(dir, 'intake.json');
  const s = signedIntake();
  s.floor = { ...s.floor, ...floor };
  fs.writeFileSync(file, JSON.stringify(s));
  return { intake: { kind: 'chat', file } };
}

test('a read that calls an answered form inbox unknown is refused', () => {
  const o = orderWith({});
  const bad = 'Business: a bakery\nForm inbox: Not known: ask the client.';
  const f = carriedFaults(o, bad);
  assert.equal(f.length, 1);
  assert.match(f[0], /enquiries/);
  assert.match(f[0], /WhatsApp, Mariam/);
});

test('a read that states the answer passes', () => {
  const o = orderWith({});
  assert.deepEqual(carriedFaults(o, 'Form inbox: WhatsApp, Mariam'), []);
});

test('an unanswered field may be not known', () => {
  const at = '2026-12-16T09:00:00.000Z';
  const o = orderWith({ enquiries: { value: '', at } });
  assert.deepEqual(carriedFaults(o, 'Form inbox: Not known: ask'), []);
});

test('the agent is handed the answers to carry', () => {
  const t = carriedText(orderWith({}));
  assert.match(t, /enquiries: WhatsApp, Mariam/);
  assert.match(t, /never `Not known:`/);
});

test('a stand-in brief carries nothing', () => {
  // the brief it names is there: one that is gone would be said
  const file = fileURLToPath(import.meta.url);
  assert.equal(carriedText({ intake: { kind: 'brief', file } }), '');
});
