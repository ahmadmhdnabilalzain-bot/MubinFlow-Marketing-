// A ruling settles the fault it was about, not the page: the settled
// faults are kept in full on the record, never read back from a talk.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reviewPages } from './lib/copy-review.mjs';
import { had, lifting, ruled as ruling }
  from './lib/had-testkit.mjs';

const page = (name, english) => ({ name, en: { english, heading: 'H' } });

/** Every page of `faults()` under the floor with those faults. */
function world(faults) {
  const sent = [];
  const rulings = [];
  const order = {};
  const said = (tail) => Object.entries(faults()).map(([n, list]) =>
    `## ${n}\nSCORE: 71/100\n${list.map((f, i) => `${i + 1}. ${f}`)
      .join('\n')}${tail}`).join('\n');
  const io = { ask: async () => said(''),
    rewrite: async (name, why) => {
      sent.push([name, why]);
      return page(name, `v${sent.length}`);
    },
    confirm: async (pages, open) => pages.map((p) => `## ${p.name}\n${
      open[p.name].faults.map((_, i) => `${i + 1}: mended`).join('\n')}`)
      .join('\n'),
    home: { on: order, job: 'J-test' },
    rule: async (_who, task) => {
      // an unproven claim is no matter of taste: every sentence is hard
      const lift = lifting(task, 'claim');
      if (lift) return lift;
      rulings.push(1);
      return ruling('Keep it plain.');
    },
    have: async () => had('I have the ruling.') };
  const rows = () => (order.approvals ?? []).map((x) => x.talk);
  return { io, sent, rows, ruled: rulings };
}

const times = async (n, pages, io, had = {}) => {
  let got = { pages, record: had };
  for (let i = 0; i < n; i += 1) {
    got = await reviewPages(got.pages, got.record, io);
  }
  return got;
};

/** The third talk is ruled, not lifted, and has the only held row. */
function held(w, record, why) {
  const t = record.talks.at(-1);
  assert.deepEqual([record.talks.length, t.lifted, t.notLifted],
    [3, false, why]);
  assert.deepEqual(w.rows(), [t.id]);
}

test('eight pages of five long faults: ruled, and held with one row',
  async () => {
    const names = [...'ABCDEFGH'];
    const faults = Object.fromEntries(names.map((n) => [n, [1, 2, 3, 4, 5]
      .map((i) => `fault ${n}${i} ${'the claim is not proven '.repeat(9)}`)]));
    const w = world(() => faults);
    const got = await times(3, names.map((n) => page(n, n)), w.io);
    const paid = w.sent.length;
    const after = await times(1, got.pages, w.io, got.record);
    held(w, after.record, 'the review speaks of a hard matter');
    assert.equal(w.sent.length, paid, 'the same faults pay no more');
  });

test('a ruling lifts no unproven claim: nothing new is sent while it is held',
  async () => {
    let list = ['no proof'];
    const w = world(() => ({ B: list }));
    const got = await times(3, [page('B', 'b')], w.io);
    assert.equal(w.ruled.length, 1);
    const paid = w.sent.length;
    list = ['no proof', 'the price is wrong'];
    const after = await times(1, got.pages, w.io, got.record);
    held(w, after.record, 'a finding is claim');
    assert.equal(w.sent.length, paid);
  });
