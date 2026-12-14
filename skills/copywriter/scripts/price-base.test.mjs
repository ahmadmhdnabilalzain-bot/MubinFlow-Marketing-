import test from 'node:test';
import assert from 'node:assert/strict';
import { priceBase } from './price-base.mjs';

test('saving against the shelf price is a fraction of the headline', () => {
  const r = priceBase({ list: 5000, listBasis: 'exVat', percentOff: 30,
    vatRate: 0.05, shelf: 3990 });
  assert.equal(r.sale, 3675);
  assert.equal(r.saving, 315);
  assert.equal(r.savingPercent, 7.89);
  assert.equal(r.restate, true);
});

test('no shelf price given: shelf is the list price with VAT', () => {
  const r = priceBase({ list: 1000, listBasis: 'exVat', percentOff: 20 });
  assert.equal(r.shelf, 1050);
  assert.equal(r.sale, 840);
  assert.equal(r.savingPercent, 20);
  assert.equal(r.restate, false);
});

test('list already includes VAT: VAT is not added twice', () => {
  const r = priceBase({ list: 1050, listBasis: 'incVat', percentOff: 10 });
  assert.equal(r.shelf, 1050);
  assert.equal(r.sale, 945);
});
