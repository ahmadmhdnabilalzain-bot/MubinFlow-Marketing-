// 5bi: a product added after the concept was filed joins the first screen
// and the closing lines; a product booked by a walkthrough offers that on
// the contact form. Nothing is sent.
import './lib/gate-testkit.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { orderCardLines } from './lib/concept-card-lines.mjs';
import { conceptOf } from './lib/concept-of.mjs';
import { madeSiteOrder } from './lib/made-site.mjs';
import { contactBody } from './lib/site-build/pages/contact.mjs';
import { formEnglish } from './lib/site-contact-form.mjs';
import { factsOf } from './lib/site-facts.mjs';
import { englishOfScreen } from './lib/site-first-screen.mjs';

const ROOMS = 'Nakhla - Rooms';
const ADDED = { date: '2026-12-12', by: 'The client', said: 'Add Rooms.',
  changes: [{ kind: 'product', action: 'add', status: 'live', name: ROOMS },
    { kind: 'service', action: 'change', name: `Actions: ${ROOMS}`,
      to: 'Book a walkthrough, through the site form' }] };
const { order: TWO } = await madeSiteOrder();
const ORDER = { ...TWO, amendments: [...TWO.amendments, ADDED] };

test('5bi: the closing line of an added product is its walkthrough', () => {
  const closing = orderCardLines(ORDER).join(' ');
  assert.match(closing, /Book a walkthrough: Nakhla - Rooms/);
  assert.doesNotMatch(closing, /preselected/);
});

test('5bi: the first screen is written for all three', () => {
  const en = englishOfScreen(conceptOf(ORDER));
  assert.equal(en.products.length, 3);
  assert.ok(en.actions.includes('Book a walkthrough: Nakhla - Rooms'));
});

test('5bi: the order before the addition keeps its concept as filed', () => {
  assert.equal(englishOfScreen(conceptOf(TWO)).products.length, 2);
});

const WORDS = Object.fromEntries(Object.entries(formEnglish(factsOf(ORDER)))
  .map(([k, en]) => [k, { en, ar: en }]));
const built = (contactForm) => contactBody({ doc: { en: { sections: [],
  lead: [] } } }, 'en', { contactForm, formKey: 'contact',
  first: { groups: [{ product: { en: ROOMS } }] }, pages: [] });

test('5bi: the contact form offers Book a walkthrough', () => {
  assert.equal(WORDS.walkthrough?.en, 'Book a walkthrough');
  assert.match(built(WORDS),
    /<option value="walkthrough">Book a walkthrough<\/option>/);
});

test('5bi: a form with no walkthrough word offers none', () => {
  const { walkthrough, ...two } = WORDS;
  assert.doesNotMatch(built(two), /value="walkthrough"/);
});
