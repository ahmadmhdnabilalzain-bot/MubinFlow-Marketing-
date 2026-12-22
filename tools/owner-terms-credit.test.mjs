// The one signed maker credit may name the brand alone; only the exact
// sentence of the order's own signed footer, nothing that starts like it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ownerTermsFaults } from './lib/owner-terms-gate.mjs';
import { makerCredits, withoutCredits } from './lib/maker-credit.mjs';

const CREDIT = 'MubinFlow is made by Demo Works, Dubai, United Arab '
  + 'Emirates.';
const signed = makerCredits([CREDIT, 'Licence No. 1', '© 2026 Demo']);
const ids = (t) => ownerTermsFaults(withoutCredits(t, signed), ['4sv'])
  .map((f) => f.id);

test('only a whole maker sentence is taken from the footer', () => {
  assert.deepEqual(signed, [CREDIT]);
  assert.deepEqual(makerCredits(['MubinFlow is made by us and more']), []);
  assert.deepEqual(makerCredits(['MubinFlow is the best.']), []);
});

test('the exact signed sentence passes, alone, quoted or listed', () => {
  for (const t of [CREDIT, `Footer, exactly: "${CREDIT}" "Licence"`,
    `Line one.\n---\n${CREDIT}\nLicence`, `Said so. ${CREDIT}`]) {
    assert.deepEqual(ids(t), [], t);
  }
});

test('anything else naming the brand alone is still refused', () => {
  for (const t of [CREDIT.replace('.', ' for you.'),
    CREDIT.replace('Demo Works', 'Other Works'),
    'MubinFlow is made by Demo Works.', `Some say ${CREDIT}`,
    `${CREDIT.slice(0, -1)}, the best.`, 'Try MubinFlow today.',
    `${CREDIT} Try MubinFlow today.`]) {
    assert.deepEqual(ids(t), ['4sv'], t);
  }
});

test('with no signed credit, the sentence is refused', () => {
  assert.deepEqual(ownerTermsFaults(CREDIT, ['4sv']).map((f) => f.id),
    ['4sv']);
});

test('the signed credit in Arabic stands too, and no other wording', () => {
  const credits = ['MubinFlow is made by QuotesDone Technologies, Dubai, '
    + 'United Arab Emirates.'];
  const left = (t) => withoutCredits(t, credits).includes('MubinFlow');
  const place = '، دبي، الإمارات العربية المتحدة.';
  assert.equal(left(`نص.\nمنصة MubinFlow من إنتاج QuotesDone Technologies${
    place}\nرخصة`), false);
  assert.equal(left(`MubinFlow من إنتاج QuotesDone Technologies${place}`),
    false);
  assert.equal(left(`MubinFlow من إنتاج شركة أخرى${place}`), true);
  assert.equal(left('جربوا MubinFlow اليوم.'), true);
  assert.equal(withoutCredits(`MubinFlow من إنتاج Acme${place}`, [])
    .includes('MubinFlow'), true);
});
