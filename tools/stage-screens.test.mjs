// A product added after the concept was picked still stands on the first
// screen with its own captured screens: the concept never named them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { screensOf } from './lib/site-build/stage-words.mjs';
import { turnScreens } from './lib/site-turns.mjs';
import { sourceOf } from './lib/site-source.mjs';

const assets = [{ id: 'm1', product: 'Marketing' },
  { id: 'p1', product: 'Projects' }, { id: 'p2', product: 'Projects' }];

test('a product the concept names no screen of uses its own', () => {
  const got = screensOf(['Brokers', 'Marketing', 'Projects'],
    { screenIds: ['b1', 'm1'] }, assets);
  assert.deepEqual(got, [['b1'], ['m1'], ['p1', 'p2']]);
});

test('a product with no screen anywhere stays bare', () => {
  const got = screensOf(['Brokers', 'Marketing', 'Legal'],
    { screenIds: ['b1', 'm1'] }, assets);
  assert.deepEqual(got[2], []);
});

test('the added product\'s screens get turn lines written too', () => {
  const concept = { screenIds: ['m1', 'b1'], motion: 'b1 then m1' };
  const products = [{ name: 'Brokers', screens: ['b1.webp'] },
    { name: 'Marketing', screens: ['m1.png'] },
    { name: 'Projects', screens: ['p1.png', 'p2.png'] }];
  assert.deepEqual(turnScreens(concept, products).map((t) => t.screen),
    ['b1', 'm1', 'p1', 'p2']);
});

test('a concept with no turn of its own adds none', () => {
  assert.deepEqual(turnScreens({ screenIds: [] },
    [{ name: 'P', screens: ['p1.png'] }]), []);
});

test('screenshots the brief says are missing give a product no screens',
  () => {
    const item = (asset, result) => ({ asset, result });
    const brief = { brandAndAssets: { inventoryResultPerAsset: [
      item('Insurance Brokers app screenshots', 'present'),
      item('Projects app screenshots', 'missing')] } };
    const { screensFor } = sourceOf({ brief, order: {}, live: [],
      deliverables: [] });
    assert.deepEqual(screensFor, ['Insurance Brokers app screenshots']);
  });
