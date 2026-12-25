// A ruling settles the fault it was about, not the page: the settled
// faults are kept in full on the record, never read back from a talk.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reviewPages } from './lib/copy-review.mjs';
import { had, ruled as ruling } from './lib/had-testkit.mjs';

const page = (name, english) => ({ name, en: { english, heading: 'H' } });

/** Every page of `faults()` under the floor with those faults. */
function world(faults) {
  const sent = [];
  const rulings = [];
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
    rule: async () => {
      rulings.push(1);
      return ruling('Keep it plain.');
    },
    have: async () => had('I have the ruling.') };
  return { io, sent, ruled: rulings };
}

const times = async (n, pages, io, had = {}) => {
  let got = { pages, record: had };
  for (let i = 0; i < n; i += 1) {
    got = await reviewPages(got.pages, got.record, io);
  }
  return got;
};

test('eight pages of five long faults: the fourth review runs', async () => {
  const names = [...'ABCDEFGH'];
  const faults = Object.fromEntries(names.map((n) => [n, [1, 2, 3, 4, 5]
    .map((i) => `fault ${n}${i} ${'the claim is not proven '.repeat(9)}`)]));
  const w = world(() => faults);
  const pages = names.map((n) => page(n, n));
  const got = await times(3, pages, w.io);
  const paid = w.sent.length;
  const after = await times(1, got.pages, w.io, got.record);
  assert.equal(after.record.talks.length, 3);
  assert.equal(w.sent.length, paid, 'the same faults pay no more');
  assert.equal(after.record.settled.length, 40);
});

test('after a ruling a new fault reaches the writer, the ruled one not',
  async () => {
    let list = ['no proof'];
    const w = world(() => ({ B: list }));
    const got = await times(3, [page('B', 'b')], w.io);
    assert.equal(w.ruled.length, 1);
    const paid = w.sent.length;
    list = ['no proof', 'the price is wrong'];
    const after = await times(1, got.pages, w.io, got.record);
    assert.equal(w.sent.length, paid + 1);
    assert.match(w.sent.at(-1)[1], /price is wrong/);
    assert.doesNotMatch(w.sent.at(-1)[1], /no proof/);
    assert.equal(after.record.talks.length, 4);
    assert.equal(w.ruled.length, 1, 'a new matter starts its own rounds');
  });
