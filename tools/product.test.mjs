import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkProduct } from './lib/product.mjs';

const ARTS = [{ id: 'calendar', inProduct: true },
  { id: 'post', inProduct: true }, { id: 'price', inProduct: false }];
const STANDING = [
  { id: 'cal-release', basedOn: 'calendar', inProduct: true },
  { id: 'old', basedOn: 'price', inProduct: false }];
const CLASSES = [{ id: 'publish', inProduct: true },
  { id: 'invoice', inProduct: false }];
const good = () => ({ screens: {
  plan: { documents: [{ artifact: 'calendar', when: 'always' }],
    standing: ['cal-release'] },
  batch: { documents: ['post'], actions: ['publish'] },
  flagged: { holds: ['never-automatic'] },
  link: { stores: 'platform-consents' },
  switch: { on: 1, off: 2, default: 'on', level0: 'no approved plan' },
} });
const run = (fn = () => {}) => {
  const p = good();
  fn(p.screens);
  return checkProduct(p, ARTS, STANDING, CLASSES);
};
const has = (out, needle) =>
  assert.ok(out.some((p) => p.includes(needle)), `${needle} in ${out}`);

test('a consistent file passes', () => {
  assert.deepEqual(run(), []);
});

test('a missing or unknown screen fails', () => {
  has(run((s) => { delete s.link; }), 'screen link: missing');
  has(run((s) => { s.extra = {}; }), 'screen extra: not a known');
});

test('the plan names known documents in the product', () => {
  has(run((s) => { s.plan.documents[0].artifact = 'ghost'; }),
    '"ghost" is not an artifact');
  has(run((s) => { s.plan.documents[0].artifact = 'price'; }),
    '"price" is not in the product');
  has(run((s) => { s.plan.documents[0].when = 'sometimes'; }),
    'when "sometimes"');
});

test('the plan names known standing releases in the product', () => {
  has(run((s) => { s.plan.standing = ['ghost']; }),
    '"ghost" is not a standing release');
  has(run((s) => { s.plan.standing = ['old']; }), '"old" is not in the');
  has(run((s) => { s.plan.documents = [
    { artifact: 'post', when: 'always' }]; }),
  'based on a document not on the plan');
});

test('a standing release based on a plan document is listed', () => {
  has(run((s) => { s.plan.standing = []; }),
    'standing release "cal-release" is missing');
});

test('the batch names known artifacts and classes in the product', () => {
  has(run((s) => { s.batch.documents = ['ghost']; }), '"ghost" is not an');
  has(run((s) => { s.batch.actions = ['ghost']; }),
    '"ghost" is not an action class');
  has(run((s) => { s.batch.actions = ['invoice']; }),
    '"invoice" is not in the product');
  has(run((s) => { s.batch.documents = []; }), 'no documents');
  has(run((s) => { s.batch.actions = []; }), 'no actions');
});

test('the switch is on for level 1, off for level 2, default on', () => {
  has(run((s) => { s.switch.on = 0; }), 'on is not level 1');
  has(run((s) => { s.switch.off = 1; }), 'off is not level 2');
  has(run((s) => { s.switch.default = 'off'; }), 'default is not');
  has(run((s) => { s.switch.level0 = ''; }), 'level0');
});
