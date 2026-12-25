// A producer that finds a used document wrong: the doubt goes to that
// document's maker, comes back, and only then is the hand-in made (4sm).
// The real host, the real store, the flow's own `make`; stand-in seats,
// no paid call. It also ties the names read from the host's refusal.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { handOverProblems } from './lib/hand-over.mjs';
import { seedOrder } from './live/web-assemble/seed.mjs';

test('wrong, answered, confirmed: then the order goes on', () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'used-wrong-'));
  process.env.MF_STANDIN_WRONG = 'assessment-website@1';
  try { seedOrder(out); } finally { delete process.env.MF_STANDIN_WRONG; }
  const order = JSON.parse(fs.readFileSync(path.join(out, 'order',
    'order.json'), 'utf8'));
  assert.ok(order.signed.includes('website-brief'));
  const talk = order.talks.find((t) =>
    t.id === 'hand-over/assessment-website@1>account-manager');
  assert.equal(talk.to, 'web-developer');
  assert.equal(talk.state, 'confirmed');
  assert.match(JSON.stringify(talk), /names no menu we can find/);
  // delivery finds the producers' sentences and asks none of them again
  const again = handOverProblems(order).filter((p) =>
    /^hand-over: (account-manager|marketing-analyst|arabic-editor) /.test(p));
  assert.deepEqual(again, []);
  fs.rmSync(out, { recursive: true, force: true });
});
