// The faults of the first paid copy, each a free code rule: the filed
// line and footer word for word, no "everything", no unsourced result,
// a claims row for each feature, one tanwin form, one quote term.
import test from 'node:test';
import assert from 'node:assert/strict';
import { footerOf, lineOf } from './lib/site-filed.mjs';
import { productFaults } from './lib/site-product-page.mjs';
import { resultFaults } from './lib/site-claims.mjs';
import { withFixed } from './lib/site-copy-fixed.mjs';
import { englishFaults } from './lib/site-copy-page.mjs';
import { copyFaults } from './lib/site-copy-gates.mjs';
import { SOURCE } from '../docs/briefs/site-v3-client/source.js';

const own = SOURCE.en.footer;
const F = { footer: { lines: [own.made, own.licence, own.copyright] },
  pages: ['Home', 'Marketing'], offerWords: 'Marketing work.',
  products: [{ name: 'Suite - Marketing', short: 'Marketing', about: '' },
    { name: 'Suite - Insurance Brokers', short: 'Insurance Brokers',
      about: '' }],
  features: { 'Suite - Marketing': ['campaigns?'] } };
const filed = lineOf(F, 'Suite - Insurance Brokers').en;

test('only the order whose footer is filed gets the filed lines', () => {
  assert.equal(footerOf(F).ar.length, 3);
  assert.equal(footerOf({ footer: { lines: ['Other'] } }), null);
  assert.equal(lineOf({ footer: { lines: [] } }, 'Marketing'), null);
});

test('a product page names what it covers, once approved', () => {
  const faults = (english) => productFaults(F, 'Insurance Brokers',
    english)
    .map((x) => x.fault).join(' ');
  assert.equal(faults(`# M\n\n${filed}`), '');
  assert.match(faults('We do everything.'), /everything.*filed line/);
  assert.match(faults(`${filed} You approve it. We approve it.`),
    /more than once/);
});

test('a result no source states is refused', () => {
  assert.match(resultFaults(F, 'Better results.')[0].fault, /results/);
});

test('a long H1 is written whole: seven words is an aim (4za)', () => {
  const faults = englishFaults('About', { ...F, concept: {} })({
    heading: 'one two three four five six seven eight', english: '' });
  assert.equal(faults.some((x) => x.field === 'heading'), false);
});

test('footer, claims rows, tanwin and the switch are code\'s', () => {
  const page = (path, heading, english, arabic) => ({ path, heading,
    text: { en: { body: english }, ar: { body: arabic } }, evidence: [],
    callsToAction: [] });
  const body = withFixed(F, { claimsList: [], pages: [
    page('/', 'Home', 'A\n\n---\nwrong', 'شكراً\n\n---\nخطأ'),
    page('/marketing', 'M', 'Your campaigns are here.', 'أ')] });
  assert.ok(body.pages[0].text.en.body.endsWith(own.copyright));
  assert.ok(body.pages[0].text.ar.body.includes(SOURCE.ar.footer.licence));
  assert.ok(body.pages[0].text.ar.body.startsWith('شكرًا'));
  assert.equal(body.claimsList.length, 1);
  assert.deepEqual(body.pages[1].evidence, [body.claimsList[0].id]);
  assert.equal(body.languageSwitch.en, 'English');
});

test('the client\'s filed line is not judged by our copy rules', () => {
  assert.deepEqual(copyFaults({ english: filed }, F), []);
  assert.ok(copyFaults({ heading: 'AI first' }, F).length > 0);
});

test('approvals that are the product\'s own work are not its line', () => {
  const faults = productFaults(F, 'Marketing', 'Drawings are approved in '
    + 'one register. Authority approvals are tracked. You approve it.');
  assert.deepEqual(faults, []);
});
