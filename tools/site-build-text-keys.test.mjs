// Every word the concept's own sections need is website-copy's: a missing
// one stops the build and is named.
import assert from 'node:assert/strict';
import test from 'node:test';
import { pagesBriefFixture, pagesCopyFixture } from
  './fixtures/site-pages-copy.mjs';
import { sitePlanOf } from './lib/site-build/inputs.mjs';
import { keyFaults } from './lib/site-build/text-keys.mjs';

const first = { groups: ['MubinFlow - Insurance Brokers',
  'MubinFlow - Marketing'].map((en) => ({ product: { en, ar: en },
  screens: [] })) };
const faultsOf = (change) => {
  const copy = pagesCopyFixture();
  change(copy);
  const plan = sitePlanOf(pagesBriefFixture(), copy);
  return keyFaults(copy, plan, { first, pages: plan.pages,
    formKey: 'contact', captures: [], screens: {} });
};
const faqOf = (copy, path) => copy.pages.find((p) => p.path === path);

test('a copy that holds every key passes', () => {
  assert.deepEqual(faultsOf(() => {}), []);
});

const CASES = [
  ['home.about.heading.en', (c) => delete c.home.about.heading],
  ['home.about.text.ar', (c) => delete c.home.about.text.ar],
  ['home.closing.heading.ar', (c) => delete c.home.closing],
  ['home.products[MubinFlow - Marketing].line.en',
    (c) => c.home.products.pop()],
  ['pages[/marketing].faq', (c) => delete faqOf(c, '/marketing').faq],
  ['pages[/insurance-brokers].faq[1].answer.ar',
    (c) => delete faqOf(c, '/insurance-brokers').faq[1].answer.ar],
  ['languageSwitch.en', (c) => delete c.languageSwitch.en],
  ['contactForm.product.ar', (c) => delete c.contactForm.product.ar],
];

for (const [key, change] of CASES) {
  test(`a missing ${key} is named`, () => {
    const faults = faultsOf(change);
    assert.ok(faults.some((f) => f.includes(`"${key}"`)), faults.join('\n'));
  });
}
