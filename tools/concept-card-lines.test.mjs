// A new card order's layout carries the words the website copy is made
// from: each live product's signed action and the menu. Code writes
// them, never a model.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardLines, demoScreens, withCardLines, withCardWords }
  from './lib/concept-card-lines.mjs';
import { englishOfScreen } from './lib/site-first-screen.mjs';

const SHOP = 'Acme Clinics - Online Booking Desk';
const APP = 'Acme Clinics - Patient App';
const brief = { constraintsAndPermits: { claimsRestrictions: [
  'Online Booking Desk leads to a contact form',
  'Patient App: Start opens the client app'] },
snapshot: { business: 'Pages: Home, Services and Contact;' } };
const concept = (layout) => ({ suite: { live: [SHOP, APP] },
  headline: 'Care, booked. / x', message: 'One place for visits.',
  heroTreatment: 'A green mark by each; label Example beside screens.',
  layout });
const of = (menu, more = {}) => cardLines({ brief, deliverables: [],
  products: [SHOP, APP], menu, ...more });

test('the copy step can read the actions and the menu', () => {
  const lines = of(['Home', 'Services']);
  assert.ok(lines.every((l) => l.length <= 80), lines.join('|'));
  const got = englishOfScreen(concept(lines));
  assert.deepEqual(got.actions, [`Request a demo: ${SHOP}`,
    `Start ${APP}`]);
  assert.deepEqual(got.menu, ['Home', 'Services']);
});

test('without a pick menu the signed brief\'s pages are the menu', () => {
  assert.deepEqual(englishOfScreen(concept(of([]))).menu,
    ['Home', 'Services', 'Contact']);
});

test('a product with no stated action takes the intake\'s action', () => {
  const lines = of([], { brief: {}, floorAction: 'Send the form' });
  assert.match(lines.join('\n'), /Closing: Send the form: Acme/);
});

test('no action anywhere: none is invented', () => {
  assert.ok(!of(['Home'], { brief: {} }).join('').includes('Closing:'));
});

test('the maker\'s own versions of the lines are replaced', () => {
  const lines = of(['Home']);
  const got = withCardLines(['Header', 'Closing: Buy now', 'Footer: x',
    'Menu leads: Shop'], lines);
  assert.deepEqual(got, ['Header', ...lines, 'Footer: x']);
});

test('the words are stated only for what the order holds', () => {
  const bare = 'x'.repeat(400);
  const both = withCardWords(bare, { live: true, demo: true });
  // nothing is cut to fit the label
  assert.ok(both.startsWith(bare));
  assert.doesNotMatch(both, /Live/);
  assert.match(both, /label Example: demo with fictional data beside/);
  const noDemo = withCardWords('Plates.', { live: true, demo: false });
  assert.doesNotMatch(noDemo, /demo/);
  const got = englishOfScreen({ ...concept(of(['Home'])),
    heroTreatment: noDemo });
  assert.equal(got.liveMark, undefined);
  assert.equal(got.demoLabel, null);
  assert.equal(withCardWords('Plates.', { live: false, demo: false }),
    'Plates.');
});

test('demo data is what the brief or a registered screen says', () => {
  const inventory = (finding) => ({ brandAndAssets: {
    inventoryResultPerAsset: [{ asset: 'App screenshots', finding }] } });
  assert.ok(demoScreens({}, inventory('Eight files; fictional demo data.')));
  assert.ok(demoScreens({ screenAssets: [{ demo: true }] }, {}));
  assert.ok(!demoScreens({}, inventory('Photos of the dining room.')));
  assert.ok(!demoScreens({}, {}));
});

test('a menu item keeps its whole words', () => {
  const read = (items) => englishOfScreen({ ...concept([
    `Menu leads: ${items}`, ...of([]).filter((l) =>
      l.startsWith('Closing'))]) }).menu;
  assert.deepEqual(read('About us; Our work'), ['About us', 'Our work']);
  assert.deepEqual(read('Home; Products to the Home row; Marketing page'),
    ['Home', 'Products', 'Marketing']);
});

test('a finding that denies demo data brings no demo label', () => {
  for (const finding of ['Real bookings, no demo data.',
    'These are not demo data.', 'Taken without any demo data.']) {
    assert.ok(!demoScreens({}, { brandAndAssets: {
      inventoryResultPerAsset: [{ asset: 'App screenshots', finding }] } }),
    finding);
  }
});
