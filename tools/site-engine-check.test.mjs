// Lines the gate's free engine checks would fault never reach a paid
// gate round.
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineFaults } from './lib/site-engine-check.mjs';
import { gateOnce } from './lib/site-gate-lines.mjs';

const BAD = [{ id: 'lead', ar: 'نظام لقطاعكم.', en: 'A CRM for your sector.' }];

test('a code missing in the Arabic is named', () => {
  assert.match(engineFaults(BAD).join(), /^lead: .*CRM/);
  assert.deepEqual(engineFaults([{ id: 'x', ar: '@' }]), []);
});

test('the paid gate is never asked for such a line', async () => {
  let paid = 0;
  const ctx = { cacheDir: `/tmp/engine-${process.pid}`,
    pageGate: async (lines) => { paid++; return { approved: true, lines }; } };
  await assert.rejects(gateOnce(ctx, 'x', BAD), /free check/);
  assert.equal(paid, 0);
});
