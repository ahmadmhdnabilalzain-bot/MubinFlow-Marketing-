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
import { taskOf } from './lib/approval-seats.mjs';
import { REFUSED } from './lib/ruled-order.mjs';

const root = new URL('..', import.meta.url).pathname;
const matrix = loadApprovals(root);
const A = 'website-design';
const base = { artifact: A, matrix, agents: agentsOf(root),
  order: 'J1', heldAt: { on: {} } };
const ORDER = 'Cut the second act.';
/** What the maker is sent: the ruling, then the work it refused. */
const ruled = (x) => !!x?.startsWith(`${ORDER}\n\n${REFUSED}\n`);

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
    if (ruled(i.question) && maker.act) return maker.act(i);
    return ruled(i.question) ? { confirmed: true, words: 'Cut.' }
      : { words: 'Mended.' };
  };
  return { ask, asked };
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

/** The maker's work and its rework: `change` says whether the ruling
 * brings new work, `sent` keeps what the rework was handed. */
function shop(change) {
  const sent = [];
  let page = 1;
  return { sent, orders: () => sent.filter((r) => ruled(r[0])).length,
    work: () => page, rework: async (_a, reasons) => {
      sent.push(reasons);
      if (change) page += 1;
    } };
}
const ruledTalk = (talks) => talks.find((t) => t.stands === false);

test('4rd: the ruling\'s words go to the rework; a refusal and no new '
  + 'work hold it on every run, two tries in all', async () => {
  const talks = [];
  const s = seats({ act: async () => ({ words: 'I will not change it.' }) });
  const m = shop(false);
  const got = [];
  for (let n = 0; n < 3; n += 1) {
    got.push((await approve({ ...base, talks, ask: s.ask, work: m.work,
      rework: m.rework })).status);
  }
  assert.deepEqual(got, ['held', 'held', 'held']);
  assert.equal(m.orders(), 2);
  assert.equal(ruledTalk(talks).acted, undefined);
});

test('4rd: new work, but the maker says it is not done: held, not acted',
  async () => {
    for (const reply of [{ confirmed: false, words: 'Not as ruled.' },
      { words: 'As you wish, in a manner of speaking.' }]) {
      const talks = [];
      const s = seats({ act: async () => reply });
      const m = shop(true);
      const r = await approve({ ...base, talks, ask: s.ask, work: m.work,
        rework: m.rework });
      assert.equal(r.status, 'held');
      assert.equal(ruledTalk(talks).acted, undefined);
      const asked = s.asked.filter((i) => i.ruling);
      // one asking a run, whatever came back
      assert.equal(asked.length, 1);
      assert.match(taskOf(asked[0], 'd'), /"confirmed"/);
    }
  });

test('4rd: new work on the ruling acts it', async () => {
  const talks = [];
  const m = shop(true);
  await approve({ ...base, talks, ask: seats().ask, work: m.work,
    rework: m.rework });
  assert.ok(ruledTalk(talks).acted);
  assert.equal(m.orders(), 1);
});

test('4rd: with no work to read, a ruling is never taken as acted',
  async () => {
    const talks = [];
    const r = await approve({ ...base, talks, ask: seats().ask });
    assert.equal(r.status, 'held');
    assert.equal(ruledTalk(talks).acted, undefined);
  });

test('4rd: a ruling made after the seat last read the work is never '
  + 'signed off in that run', async () => {
  const talks = [];
  const s = seats();
  const r = await approve({ ...base, talks, ask: s.ask });
  const ruled = s.asked.findIndex((i) => i.kind === 'rule');
  const read = s.asked.findLastIndex((i) => i.kind === 'review'
    && !i.closing);
  assert.equal(r.status, ruled > read ? 'held' : 'signed-off');
});

test('4rd: a crash in the ruled rework stops the run, and the '
  + 'rerun takes the ruling up before anything is signed', async () => {
  const talks = [];
  const s = seats();
  const at = (min) => () => new Date(Date.parse('2026-12-01T08:00:00Z')
    + min * 60_000).toISOString();
  await assert.rejects(approve({ ...base, talks, ask: s.ask, now: at(0),
    work: () => 1, rework: async (_a, reasons) => {
      if (ruled(reasons[0])) throw new Error('crashed');
    } }), /crashed/);
  const m = shop(true);
  // a failed make comes back on the clock, ten minutes on
  const r = await approve({ ...base, talks, stopOnReturn: true, now: at(10),
    work: m.work, rework: m.rework, ask: seats().ask });
  assert.equal(r.status, 'returned');
  assert.deepEqual(m.sent.map((r) => r.map(ruled)), [[true]]);
});

/** The maker never confirms the ruling until `later` says so. */
async function unconfirmed() {
  const talks = [];
  const m = shop(true);
  let says = { confirmed: false, words: 'Cut which act?' };
  const s = seats({ have: async () => says });
  // each run comes back later than the longest wait between askings
  let hours = 0;
  const run = () => { const at = Date.now() + 7 * 3_600_000 * hours++;
    return approve({ ...base, talks, ask: s.ask, work: m.work,
      rework: m.rework, now: () => new Date(at).toISOString() }); };
  const first = await run();
  const since = (n) => s.asked.slice(n).map((i) => i.kind);
  return { talks, m, s, run, first, since,
    confirms: () => { says = { confirmed: true, words: 'I have it.' }; } };
}

test('4rd: a rerun on an unconfirmed ruling asks the confirmation only: '
  + 'no review, no rework, on every run', async () => {
  const u = await unconfirmed();
  assert.equal(u.first.status, 'held');
  const made = u.m.sent.length;
  for (let n = 0; n < 2; n += 1) {
    const at = u.s.asked.length;
    const r = await u.run();
    assert.equal(r.status, 'held');
    assert.match(r.records.at(-1).why, /confirm|still asks/);
    const kinds = u.since(at);
    assert.ok(kinds.includes('have'), kinds.join());
    assert.ok(kinds.every((k) => k === 'have' || k === 'rule'), kinds.join());
    // at a coming back a side still asking is answered (LEDGER 5dg)
    assert.ok(kinds.length <= 4, kinds.join());
  }
  assert.equal(u.m.sent.length, made);
});

test('4rd: the confirmation comes on a rerun: the ruled work goes on',
  async () => {
    const u = await unconfirmed();
    u.confirms();
    const made = u.m.sent.length;
    const at = u.s.asked.length;
    const r = await u.run();
    assert.equal(u.since(at)[0], 'have');
    assert.ok(ruledTalk(u.talks).acted);
    assert.deepEqual(u.m.sent.slice(made).map((r) => r.map(ruled)),
      [[true]]);
    assert.equal(r.status, 'signed-off');
  });

test('4rd: a ruling whose tries are used is held with no new review',
  async () => {
    const talks = [];
    const s = seats({ act: async () => ({ words: 'No.' }) });
    const m = shop(false);
    const run = () => approve({ ...base, talks, ask: s.ask, work: m.work,
      rework: m.rework });
    await run();
    await run();
    const at = s.asked.length;
    const made = m.sent.length;
    const r = await run();
    assert.equal(r.status, 'held');
    assert.deepEqual(s.asked.slice(at), []);
    assert.equal(m.sent.length, made);
  });
