// A ruling that the work does not stand (LEDGER 4rd): while the maker has
// not confirmed and acted on it, nothing is signed off, on this run or the
// next.
import test from 'node:test';
import assert from 'node:assert/strict';
import './lib/ts-load.mjs';
import { loadApprovals, seatFor } from './lib/approvals.mjs';
import { approve } from './lib/approval-run.mjs';
import { agentsOf } from './lib/approval-gate.mjs';
import { makerOf } from './lib/approval-talks.mjs';

const root = new URL('..', import.meta.url).pathname;
const matrix = loadApprovals(root);
const A = 'website-design';
const base = { artifact: A, matrix, agents: agentsOf(root) };
const ORDER = 'Cut the second act.';

/** The seat sends it back three times, then approves; the manager rules
 * against the work. `maker` answers what the maker is asked. */
function seats(maker = {}) {
  let reviews = 0;
  const asked = [];
  const ask = async (i) => {
    asked.push(i);
    if (i.kind === 'review') {
      // its own closing read of the answers stays unsatisfied
      if (i.closing) {
        return { verdict: 'return', reasons: ['still thin'] };
      }
      reviews += 1;
      return { verdict: reviews > 3 ? 'approve' : 'return',
        reasons: [reviews > 3 ? 'it holds now' : 'the story is thin'] };
    }
    if (i.kind === 'rule') return { stands: false, words: ORDER };
    if (i.kind === 'have') {
      return i.seat === makerOf(A) && maker.have ? maker.have(i)
        : { confirmed: true, words: 'I have it.' };
    }
    if (i.question === ORDER && maker.act) return maker.act(i);
    return { words: 'Mended.' };
  };
  return { ask, asked, orders: () => asked.filter((i) => i.question
    === ORDER).length };
}

test('the seat that signs is not the maker', () => {
  assert.notEqual(seatFor(matrix, A), makerOf(A));
});

test('4rd: a maker that refuses the ruling: held, never signed off',
  async () => {
    const talks = [];
    const s = seats({ have: async () => ({ confirmed: false,
      words: 'I will not cut it.' }) });
    const r = await approve({ ...base, talks, ask: s.ask });
    assert.equal(r.status, 'held');
    assert.equal(r.records.at(-1).to, 'account-manager');
  });

test('4rd: a maker that does nothing on the ruling: held, never signed off',
  async () => {
    const s = seats({ act: async () => ({ words: ' ' }) });
    const r = await approve({ ...base, talks: [], ask: s.ask });
    assert.equal(r.status, 'held');
  });

test('4rd: a crash after the ruling: the rerun takes it up with the maker '
  + 'and does not sign off', async () => {
  const talks = [];
  const s = seats({ act: async () => { throw new Error('crashed'); } });
  await assert.rejects(approve({ ...base, talks, ask: s.ask }), /crashed/);
  const next = seats();
  const sent = [];
  const r = await approve({ ...base, talks, stopOnReturn: true,
    rework: async (_a, reasons) => sent.push(reasons), ask: next.ask });
  assert.equal(r.status, 'returned');
  assert.equal(next.orders(), 1, 'the maker was not asked to act');
  assert.deepEqual(sent, [[ORDER]]);
});
