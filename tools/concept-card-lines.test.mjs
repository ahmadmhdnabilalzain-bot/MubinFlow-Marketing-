// A new card order's layout carries the words the website copy is made
// from: each live product's signed action and the menu. Code writes
// them, never a model.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardLines, withCardLines, withCardWords }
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

test('the Live mark and demo label are stated when the card is silent',
  () => {
    const bare = 'x'.repeat(400);
    const hero = withCardWords(bare);
    assert.ok(hero.length <= 400);
    const got = englishOfScreen({ ...concept(of(['Home'])),
      heroTreatment: hero });
    assert.equal(got.liveMark, 'Live');
    assert.equal(got.demoLabel, 'Example: demo with fictional data');
    const own = 'A blue Open mark; label Sample beside it.';
    assert.equal(withCardWords(own), own);
  });
