// A bare verdict is nobody's words (LEDGER 4rd): the seat is asked again,
// two askings in all (4k), then the matter is held and nothing goes back
// empty.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadApprovals } from './lib/approvals.mjs';
import { approve } from './lib/approval-run.mjs';
import { taskOf } from './lib/approval-seats.mjs';
import { agentsOf, decideOnOrder } from './lib/approval-gate.mjs';

const root = new URL('..', import.meta.url).pathname;
const matrix = loadApprovals(root);
const agents = agentsOf(root);
const A = 'website-concept';
const base = { artifact: A, matrix, agents, order: 'J-9' };
const side = (i) => (i.kind === 'answer' ? { words: 'Mended.' }
  : i.kind === 'confirm' ? { settled: true, words: 'Taken.' }
    : i.kind === 'have' ? { confirmed: true, words: 'I have it.' } : null);

test('a return with no reason is asked again, the ask saying a reason is '
  + 'missing, and the second answer\'s words reach the maker', async () => {
  const asks = [];
  const sent = [];
  const r = await approve({ ...base,
    rework: async (_a, reasons) => sent.push(reasons),
    ask: async (i) => {
      if (side(i)) return side(i);
      asks.push(i);
      if (asks.length === 1) return { verdict: 'return' };
      if (asks.length === 2) {
        return { verdict: 'return', reasons: ['the story is thin'] };
      }
      return { verdict: 'approve', reasons: ['now it holds'] };
    } });
  assert.equal(r.status, 'signed-off');
  assert.equal(asks[0].unclear, undefined);
  assert.equal(asks[1].unclear, true);
  assert.match(taskOf(asks[1], 'd'), /gave no reason/);
  assert.deepEqual(sent, [['the story is thin']]);
});

test('a seat that never gives a reason: two askings, then held, nothing '
  + 'sent back and no talk holds its bare verdict', async () => {
  let asks = 0;
  const sent = [];
  const talks = [];
  const r = await approve({ ...base, talks,
    rework: async (_a, reasons) => sent.push(reasons),
    ask: async (i) => side(i) ?? (asks += 1, { verdict: 'return',
      reasons: [' '] }) });
  assert.equal(r.status, 'held');
  assert.equal(asks, 2);
  assert.deepEqual(sent, []);
  assert.deepEqual(talks, []);
  assert.equal(r.records.at(-1).to, 'account-manager');
});

test('a consulted seat that gives no reason is asked again, then held',
  async () => {
    let consults = 0;
    const talks = [];
    const r = await approve({ ...base, talks, ask: async (i) => {
      if (i.kind === 'consult') return (consults += 1,
        { stance: 'return' });
      return side(i) ?? { verdict: 'consult',
        consult: { seat: 'copywriter', question: 'tone?' } };
    } });
    assert.equal(r.status, 'held');
    assert.equal(consults, 2);
    assert.ok(!talks.some((t) => t.turns.some((x) => x.text === 'return')));
  });

test('the Account Manager is told of a held matter once', async () => {
  const order = { orderId: 'J-9' };
  const ask = async (i) => side(i) ?? { verdict: 'approve' };
  for (let n = 0; n < 3; n += 1) {
    await decideOnOrder(order, A, { matrix, agents, ask });
  }
  assert.equal(order.approvals.filter((x) => x.kind === 'held').length, 1);
});
