// A seat of a hand-over that is silent, throws or cannot be read is one
// unanswered ask: filed on the talk, told to the Account Manager by one
// row, and asked again by the clock alone. Only a document is filed as a
// document. Stand-in seats.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { doc, GOOD, NEW, world } from './lib/hand-over-silent-testkit.mjs';

const boom = () => { throw new Error('boom'); };

for (const [who, seat] of [['reader', 'read'], ['maker', 'answer'],
  ['manager', 'rule']]) {
  for (const [how, say] of [['silent', () => ''], ['throws', boom],
    ['unreadable', () => (seat === 'answer' ? '' : 'sure, fine')]]) {
    test(`${who} ${how}: one row, no ask until its time`, async () => {
      const w = world({ [seat]: say });
      await w.run();
      const asked = w.calls.length;
      for (let n = 0; n < 4; n += 1) {
        await w.run();
        await w.clock();
      }
      assert.equal(w.calls.length, asked, w.calls.join(','));
      assert.equal(w.rows().length, 1, JSON.stringify(w.order().talks));
    });
  }
}

for (const [who, seat] of [['reader', 'read'], ['maker', 'answer']]) {
  test(`the clock asks a silent ${who} again, once`, async () => {
    const w = world({ [seat]: () => '' });
    await w.run();
    const n = () => w.calls.filter((c) => c === seat).length;
    const first = n();
    w.later(11);
    await w.clock();
    assert.equal(n(), first + 1);
    w.seats[seat] = GOOD[seat];
    w.later(61);
    await w.clock();
    assert.ok(n() > first + 1);
  });
}

for (const [who, seat, more] of [['maker', 'make', 1],
  ['reader', 'check', 1]]) {
  test(`${who} silent on the new text: a row, and it is told once`,
    async () => {
      const w = world({ [seat]: () => '' });
      await w.run();
      await w.run();
      assert.equal(w.rows().length, 1);
      const asked = w.calls.filter((c) => c === seat).length;
      w.later(11);
      await w.clock();
      assert.equal(w.calls.filter((c) => c === seat).length, asked + more);
      assert.equal(w.rows().length, 1);
    });
}

for (const said of ['I will not.', '{"confirmed":false}', NEW,
  'Sorry, I cannot do that.', '...', doc('...'), doc('')]) {
  test(`not a document, not filed: ${said}`, async () => {
    const w = world({ make: () => said });
    await w.run();
    await w.run();
    assert.deepEqual(w.order().records.filter((r) => r.reworked), []);
    assert.equal(w.rows().length, 1);
    assert.ok(w.calls.filter((c) => c === 'make').length <= 2);
  });
}

test('the declared document, and it alone, is filed', async () => {
  const w = world({});
  await w.run();
  const [made] = w.order().records.filter((r) => r.reworked);
  assert.equal(fs.readFileSync(path.join(w.dir, made.files[0]), 'utf8'),
    NEW);
});

test('"false" in words is no yes from the reader', async () => {
  const w = world({ check: () => '{"settled":"false","words":"No."}' });
  await w.run();
  assert.deepEqual(w.order().records.filter((r) => r.reworked), []);
  assert.equal(w.rows().length, 1);
});
