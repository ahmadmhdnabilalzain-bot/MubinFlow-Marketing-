// 5bi: the picked concept was filed with two live products; the first
// screen and our own words still speak for all three. Nothing is sent.
import { FROZEN } from './lib/website-order.mjs';
import './lib/gate-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { orderCardLines } from './lib/concept-card-lines.mjs';
import { conceptOf } from './lib/concept-of.mjs';
import { OWN_POSITIONING } from './lib/positioning-own.mjs';
import { contactBody } from './lib/site-build/pages/contact.mjs';
import { formEnglish } from './lib/site-contact-form.mjs';
import { factsOf } from './lib/site-facts.mjs';
import { englishOfScreen } from './lib/site-first-screen.mjs';

const ORDER = JSON.parse(fs.readFileSync(
  `${FROZEN}/order.json`, 'utf8'));

test('5bi: the closing line of Projects is its walkthrough', () => {
  const closing = orderCardLines(ORDER).join(' ');
  assert.match(closing, /Book a walkthrough: MubinFlow - Projects/);
  assert.doesNotMatch(closing, /preselected/);
});

test('5bi: the first screen is written for all three', () => {
  const en = englishOfScreen(conceptOf(ORDER));
  assert.equal(en.products.length, 3);
  assert.ok(en.actions.includes('Book a walkthrough: MubinFlow - Projects'));
});

test('5bi: a two-product order keeps its concept as filed', () => {
  const before = { ...ORDER, amendments: ORDER.amendments.slice(0, 12) };
  assert.equal(englishOfScreen(conceptOf(before)).products.length, 2);
});

test('5bi: our words say nothing the source does not', () => {
  assert.doesNotMatch(JSON.stringify(OWN_POSITIONING), /its own copy of/);
  assert.ok(OWN_POSITIONING.Projects.cost.length > 0);
});

const WORDS = Object.fromEntries(Object.entries(formEnglish(factsOf(ORDER)))
  .map(([k, en]) => [k, { en, ar: en }]));
const built = (contactForm) => contactBody({ doc: { en: { sections: [],
  lead: [] } } }, 'en', { contactForm, formKey: 'contact',
  first: { groups: [{ product: { en: 'MubinFlow - Projects' } }] },
  pages: [] });

test('5bi: the contact form offers Book a walkthrough', () => {
  assert.equal(WORDS.walkthrough?.en, 'Book a walkthrough');
  assert.match(built(WORDS),
    /<option value="walkthrough">Book a walkthrough<\/option>/);
});

test('5bi: a form with no walkthrough word offers none', () => {
  const { walkthrough, ...two } = WORDS;
  assert.doesNotMatch(built(two), /value="walkthrough"/);
});
