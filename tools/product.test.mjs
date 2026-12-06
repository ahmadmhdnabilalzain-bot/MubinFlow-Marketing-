import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkProduct } from './lib/product.mjs';

const ARTS = [{ id: 'calendar', inProduct: true },
  { id: 'post', inProduct: true }, { id: 'brief', inProduct: true },
  { id: 'price', inProduct: false }];
const STANDING = [
  { id: 'cal-release', basedOn: 'calendar', inProduct: true },
  { id: 'old', basedOn: 'price', inProduct: false }];
const CLASSES = [{ id: 'publish', inProduct: true },
  { id: 'invoice', inProduct: false }];
const SERVICES = [{ id: 'always', artifacts: ['post', 'brief', 'price'] },
  { id: 'social', artifacts: ['calendar'] }];
const doc = (artifact, when = 'always') => ({ artifact, when });
const good = () => ({ screens: {
  intake: { person: 'client', documents: [doc('brief')] },
  setup: { person: 'client', documents: [doc('brief')] },
  plan: { person: 'client',
    documents: [doc('calendar', 'in-scope')], standing: ['cal-release'] },
  batch: { person: 'client', documents: [doc('post')],
    actions: ['publish'] },
  flagged: { person: 'named-on-item', holds: ['never-automatic'] },
  link: { person: 'client', stores: 'platform-consents' },
  switch: { person: 'client', on: 1, off: 2, default: 'on',
    level0: 'no approved plan' },
} });
const run = (fn = () => {}) => {
  const p = good();
  fn(p.screens);
  return checkProduct(p, ARTS, STANDING, CLASSES, SERVICES);
};
const has = (out, needle) =>
  assert.ok(out.some((p) => p.includes(needle)), `${needle} in ${out}`);

test('a consistent file passes', () => {
  assert.deepEqual(run(), []);
});

test('a missing or unknown screen fails', () => {
  has(run((s) => { delete s.link; }), 'screen link: missing');
  has(run((s) => { delete s.intake; }), 'screen intake: missing');
  has(run((s) => { s.extra = {}; }), 'screen extra: not a known');
});

test('each screen names the person who performs it', () => {
  has(run((s) => { s.plan.person = 'operator'; }),
    'screen plan: person is not client');
  has(run((s) => { s.flagged.person = 'client'; }),
    'screen flagged: person is not named-on-item');
});

test('a document on a screen is known, in the product, with a when', () => {
  has(run((s) => { s.intake.documents[0].artifact = 'ghost'; }),
    'intake: "ghost" is not an artifact');
  has(run((s) => { s.setup.documents = [doc('price')]; }),
    'setup: "price" is not in the product');
  has(run((s) => { s.batch.documents[0].when = 'sometimes'; }),
    'when "sometimes"');
  has(run((s) => { s.plan.documents = []; }), 'plan: no documents');
});

test('in-scope fits a service other than always, and only then', () => {
  has(run((s) => { s.plan.documents[0].when = 'always'; }),
    'does not fit service social');
  has(run((s) => { s.intake.documents[0].when = 'in-scope'; }),
    'does not fit service always');
  assert.deepEqual(run((s) => {
    s.intake.documents[0].when = 'new-or-major';
    s.setup.documents[0].when = 'first-or-changed';
  }), []);
});

test('the plan names known standing releases in the product', () => {
  has(run((s) => { s.plan.standing = ['ghost']; }),
    '"ghost" is not a standing release');
  has(run((s) => { s.plan.standing = ['old']; }), '"old" is not in the');
  has(run((s) => { s.plan.documents = [doc('post')]; }),
    'based on a document not on the plan');
});

test('a standing release based on a plan document is listed', () => {
  has(run((s) => { s.plan.standing = []; }),
    'standing release "cal-release" is missing');
});

test('the batch names known classes in the product', () => {
  has(run((s) => { s.batch.actions = ['ghost']; }),
    '"ghost" is not an action class');
  has(run((s) => { s.batch.actions = ['invoice']; }),
    '"invoice" is not in the product');
  has(run((s) => { s.batch.actions = []; }), 'no actions');
});

test('the switch is on for level 1, off for level 2, default on', () => {
  has(run((s) => { s.switch.on = 0; }), 'on is not level 1');
  has(run((s) => { s.switch.off = 1; }), 'off is not level 2');
  has(run((s) => { s.switch.default = 'off'; }), 'default is not');
  has(run((s) => { s.switch.level0 = ''; }), 'level0');
});
