// About, Contact and the legal pages: built from the order's own words,
// with a refusal where a word is missing or barred.
import test from 'node:test';
import assert from 'node:assert/strict';
import { aboutFaults } from './lib/site-build/pages/about.mjs';
import { contactBody, contactFaults } from
  './lib/site-build/pages/contact.mjs';
import { composedFaults } from './lib/site-build/pages/index.mjs';
import { legalPageBody } from './lib/site-build/pages/legal-page.mjs';

const about = (english) => ({ name: 'About', key: 'about',
  copy: { text: { en: { body: english } } },
  doc: { en: { sections: [[], []] } } });

test('the Vision is worded as an aim, never as a fact', () => {
  assert.deepEqual(aboutFaults(about('We aim to be the strongest.')), []);
  assert.match(aboutFaults(about('We are the strongest.'))[0], /not an aim/);
});

test('a contact page with no form words is refused', () => {
  assert.match(contactFaults({ name: 'Contact' }, {})[0],
    /holds no contactForm/);
});

test('an order rule of ours never reaches a composed page', () => {
  const page = about('Your order includes two rounds of changes.');
  const ctx = { first: { groups: [] }, formKey: 'contact', captures: [],
    screens: {} };
  assert.ok(composedFaults([page], ctx, ['en'])
    .some((f) => /order rule/.test(f)));
});

const WORDS = Object.fromEntries(['name', 'email', 'subject', 'demo',
  'question', 'enquiry', 'privacy', 'message', 'consent', 'send',
  'success', 'invalid',
  'failed', 'product'].map((k) => [k, { en: k, ar: k }]));
const contact = () => contactBody({ doc: { en: { lead: [], sections: [] } } },
  'en', { contactForm: WORDS, formKey: 'contact', first: { groups: [
    { product: { en: 'MubinFlow - Marketing', ar: 'x' } }] } });

test('the form asks only for what the filed Privacy text names', () => {
  const names = [...contact().matchAll(/ name="([a-z]+)"/g)].map((m) => m[1]);
  assert.deepEqual(names,
    ['name', 'email', 'product', 'kind', 'message', 'consent', 'website']);
  assert.match(contact(), /<option value="marketing">/);
});

test('a legal page lists its own headings and changes no word', () => {
  const doc = { lead: [{ k: 'h1', t: 'Privacy' }],
    sections: [[{ k: 'h2', t: 'One' }], [{ k: 'h2', t: 'Two' }]] };
  const out = legalPageBody({ doc: { en: doc } }, 'en');
  assert.match(out, /href="#c2">Two<\/a>/);
  assert.match(out, /<h2 id="c2">Two<\/h2>/);
  assert.ok(out.indexOf('<h1') < out.indexOf('<nav'), 'title first');
});
