// LEDGER 4uw: injected times only, never the real clock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkFresh } from './check-handover-fresh.mjs';

const doc = (stamp) => `# Handover\n\n${stamp}\n\nbody\n`;
const OK = 'Updated: 2026-12-20T15:00Z';

test('missing stamp fails', () => {
  assert.equal(checkFresh('# Handover\nbody\n').ok, false);
});
test('bad format fails', () => {
  for (const s of ['Updated: 2026-12-20 15:00', 'Updated: 2026-12-20T15:00',
    'Updated: 2026-12-20T15:00:00Z', 'Updated: 2026-13-45T25:99Z']) {
    assert.equal(checkFresh(doc(s)).ok, false, s);
  }
});
test('stamp beyond line 15 fails', () => {
  const t = `${'x\n'.repeat(15)}${OK}\n`;
  assert.equal(checkFresh(t).ok, false);
});
test('fresh passes', () => {
  const r = checkFresh(doc(OK), '2026-12-20T15:10:00+00:00');
  assert.equal(r.ok, true);
  assert.equal(r.gap, 10);
});
test('stale by 31 minutes fails', () => {
  const r = checkFresh(doc(OK), '2026-12-20T15:31:00Z');
  assert.equal(r.ok, false);
  assert.equal(r.gap, 31);
});
test('exactly 30 minutes passes', () => {
  assert.equal(checkFresh(doc(OK), '2026-12-20T15:30:00Z').ok, true);
});
test('timezone offsets are honoured', () => {
  assert.equal(checkFresh(doc(OK), '2026-12-20T19:20:00+04:00').ok, true);
});
test('no commit time checks the stamp only', () => {
  assert.equal(checkFresh(doc(OK)).ok, true);
});
