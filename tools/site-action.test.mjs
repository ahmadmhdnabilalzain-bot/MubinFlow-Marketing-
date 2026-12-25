// The page plan and its button follow the client's own answer to what a
// visitor should do, on a site that sells no listed product.
import test from 'node:test';
import assert from 'node:assert/strict';
import { actionOf } from './lib/site-rows.mjs';
import { callsOf } from './lib/site-cta.mjs';

const F = { products: [], pages: ['Home', 'Contact'],
  action: 'Order a cake on WhatsApp', enquiryWhatsapp: '971557654321',
  languages: ['en', 'ar'] };
const to = (name, f) => callsOf(name, f, { ctaLabel: 'Order' },
  { ctaLabelAr: 'اطلب' })[0].destination;

test('a home page with no products is planned for the asked action', () => {
  assert.equal(actionOf('Home', F), 'Order a cake on WhatsApp');
  assert.equal(to('Home', F), 'https://wa.me/971557654321');
});

test('the contact page keeps its form, and another action its page', () => {
  assert.equal(actionOf('Contact', F), 'Send the contact form');
  assert.equal(to('Contact', F), '/contact#form');
  const call = { ...F, action: 'Book a call' };
  assert.equal(actionOf('Home', call), 'Book a call');
  assert.equal(to('Home', call), '/contact');
  assert.equal(to('Home', { ...F, enquiryWhatsapp: null }), '/contact');
});
