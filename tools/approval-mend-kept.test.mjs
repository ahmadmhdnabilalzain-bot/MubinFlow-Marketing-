// A piece remade on a ruling is read, never remade, where a seat is
// silent or the run stops (approval-consult).
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { run } from './talk-probes/approval-kit.mjs';

for (const at of ['reader', 'maker', 'silent-maker', 'silent-reader']) {
  test(`approval: ${at} after the ruled remake`, async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const talks = [];
    let made = 0;
    let ruled = false;
    let fail = true;
    const seen = [];
    const ask = async (i) => {
      seen.push(`${i.kind}${i.closing ? '*' : ''}${i.ruling ? '!' : ''}`);
      if (i.kind === 'rule') {
        ruled = true;
        return { stands: false, words: 'Say the hour.' };
      }
      if (i.kind === 'have') return { confirmed: true, words: 'I have it.' };
      if (i.kind === 'consult') {
        return { stance: 'approve', reasons: ['the tone holds'] };
      }
      if (i.kind === 'answer') {
        if (i.ruling && fail && at === 'maker') throw new Error('killed');
        if (i.ruling && fail && at === 'silent-maker') return { words: '' };
        return { words: 'Done.', confirmed: true };
      }
      if (i.kind !== 'review') return { same: false, words: 'New.' };
      if (i.closing) {
        if (!ruled) return { verdict: 'return', reasons: ['still open'] };
        if (fail && at === 'reader') throw new Error('killed');
        if (fail && at === 'silent-reader') {
          return { verdict: 'approve', reasons: [] };
        }
        return { verdict: 'approve', reasons: ['it says the hour'] };
      }
      if (ruled) return { verdict: 'approve', reasons: ['reads well'] };
      return { verdict: 'consult', reasons: ['one doubt'],
        consult: { seat: 'copywriter', question: 'Is the tone right?' } };
    };
    const go = () => run({ talks, stand: true, ask,
      rework: async (_a, why) => {
        if (why.join().includes('Say the hour')) made += 1;
      } });
    const out = await go().then((r) => r.status, (e) => e.message);
    assert.equal(made, 1);
    fail = false;
    for (const h of [1, 7, 30]) {
      t.mock.timers.tick(h * 3600_000);
      seen.length = 0;
      await go().catch((e) => e);
      if (talks[0].acted) break;
    }
    assert.equal(made, 1, 'the piece is not remade again');
    assert.ok(talks[0].acted);
  });
}
