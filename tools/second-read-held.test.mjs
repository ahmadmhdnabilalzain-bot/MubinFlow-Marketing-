// A second read that throws once its talk is ruled: the talk's row is on
// the order as written, never only on the order in memory.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import { closeReads, openRead } from './lib/second-read.mjs';
import { ruled } from './lib/had-testkit.mjs';

test('a second read that throws once ruled leaves its row written',
  async () => {
    const order = { jobNumber: 'J1' };
    let written = {};
    const save = () => { written = structuredClone(order); };
    await openRead(order, 'sop', 'managing-director',
      'operations-manager', 'another road', save);
    // the seat returns it until the manager rules; then the run of the
    // side asked to have the ruling fails
    const asked = [];
    const ask = async (q) => {
      asked.push(q.kind);
      if (q.kind === 'answer') return { words: 'It is done.' };
      if (q.kind === 'rule') return ruled('Cut it to one page.', false);
      if (q.kind === 'have') throw new Error('the seat run failed');
      return { verdict: 'return', reasons: ['line 1 is long'] };
    };
    await assert.rejects(async () => {
      for (let n = 0; n < 5; n += 1) {
        await closeReads(order, 'sop', ask, save);
      }
    }, /run failed/, asked.join(' '));
    assert.deepEqual((written.approvals ?? []).map((r) => [r.kind, r.matter]),
      [['held', 'second-read:sop:1']]);
  });
