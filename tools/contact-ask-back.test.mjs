// An unanswered ask that was answered and removed is not written back by
// one who read it before: it would stay open with no row and hold the order.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { answered, holdAsk, wakeAsk } from './lib/contact-ask.mjs';
import { talksIn } from './lib/contact-talks-file.mjs';

async function asked() {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'back-')),
    'order.json');
  fs.writeFileSync(file, '{"jobNumber":"J","orderId":"J"}');
  await holdAsk({ file, jobNumber: 'J' },
    { kind: 'audit', seat: 'cro-specialist', message: 'silent' });
  return { file, stale: talksIn(file)[0] };
}

test('a removed ask is not woken back onto the order', async () => {
  const { file, stale } = await asked();
  answered(file, 'audit');
  wakeAsk(file, stale, new Date().toISOString());
  assert.deepEqual(talksIn(file), []);
});

test('an ask still on file is woken as filed now', async () => {
  const { file, stale } = await asked();
  await holdAsk({ file, jobNumber: 'J' },
    { kind: 'audit', seat: 'cro-specialist', message: 'silent again' });
  wakeAsk(file, stale, new Date().toISOString());
  const [talk] = talksIn(file);
  assert.ok(talk.turns.some((x) => x.text === 'silent again'));
  assert.ok(talk.turns.at(-1).reasked);
});
