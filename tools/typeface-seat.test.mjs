// LEDGER 5cu: the creative director's seat is asked for the typeface at
// the concept step; a client's own font comes first; no answer that the
// build would refuse is filed.
import assert from 'node:assert/strict';
import test from 'node:test';
import { chooseTypeface, typefaceLine } from './lib/typeface-seat.mjs';

const answer = (o) => ({ text: JSON.stringify(o) });
const PAIR = { latin: 'cormorant-garamond', arabic: 'noto-naskh-arabic',
  reason: 'a fine serif and naskh for a perfume house' };
const seat = (...says) => {
  const asked = [];
  return { asked, ask: async (q) => (asked.push(q),
    answer(says[Math.min(asked.length, says.length) - 1])) };
};

test('the seat picks, with its reason, and it is on the record', async () => {
  const order = { brand: { kind: 'none' }, sector: 'perfume' };
  const s = seat(PAIR);
  assert.deepEqual(await chooseTypeface(order, s.ask), []);
  assert.deepEqual(order.brand.typeface, { kind: 'picked', ...PAIR });
  assert.match(s.asked[0].task, /cormorant-garamond/);
  assert.match(s.asked[0].task, /perfume/);
  assert.match(typefaceLine(order), /Cormorant Garamond.*Noto Naskh/);
});

test('a choice already on file is not asked for again', async () => {
  const order = { brand: { typeface: { kind: 'picked', ...PAIR } } };
  const s = seat(PAIR);
  assert.deepEqual(await chooseTypeface(order, s.ask), []);
  assert.equal(s.asked.length, 0);
});

test('a font of the client comes first; only the rest is picked',
  async () => {
    const own = [{ name: 'Manrope', from: 'client-upload' }];
    const order = { brand: { kind: 'existing', fonts: own } };
    const s = seat({ ...PAIR, latin: 'inter', arabic: 'cairo' },
      { ...PAIR, latin: 'manrope', arabic: 'cairo' });
    assert.deepEqual(await chooseTypeface(order, s.ask), []);
    assert.equal(order.brand.typeface.kind, 'own');
    assert.equal(order.brand.typeface.latin, 'manrope');
    assert.equal(s.asked.length, 2);
  });

test('a font of the client in both scripts needs no seat', async () => {
  const order = { brand: { fonts: [{ name: 'Cairo' }] } };
  const s = seat(PAIR);
  assert.deepEqual(await chooseTypeface(order, s.ask), []);
  assert.deepEqual(order.brand.typeface, { kind: 'own',
    latin: 'cairo-latin', arabic: 'cairo' });
  assert.equal(s.asked.length, 0);
});

test('a bad answer twice, or a font not on the shelf, files nothing',
  async () => {
    const order = { brand: {} };
    const s = seat({ latin: 'arial', arabic: 'cairo', reason: 'x' });
    assert.match((await chooseTypeface(order, s.ask)).join(), /arial/);
    assert.equal(order.brand.typeface, undefined);
    const own = { brand: { fonts: [{ name: 'Desert Sans' }] } };
    assert.match((await chooseTypeface(own, s.ask)).join(), /Desert Sans/);
    assert.equal(s.asked.length, 2);
  });
