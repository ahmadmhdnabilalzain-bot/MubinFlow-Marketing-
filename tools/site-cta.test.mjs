// A button never points at a page the brief does not have.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { callsOf, enquiryAt } from './lib/site-cta.mjs';

const said = { ctaLabel: 'Send', ctaLabelAr: 'أرسل' };
const go = (name, pages) => callsOf(name, { pages }, said, said)[0]
  .destination;

test('an enquiry goes to the contact page when the brief has one', () => {
  assert.equal(enquiryAt({ pages: ['Home', 'Contact us'] }), '/contact');
  assert.equal(go('Home', ['Home', 'Contact']), '/contact');
});

test('on a site with no contact page it goes to the form itself', () => {
  assert.equal(go('Home', ['Home']), '#form');
});

test('the contact page\'s own button goes to its form', () => {
  assert.equal(go('Contact', ['Home', 'Contact']), '/contact#form');
});
