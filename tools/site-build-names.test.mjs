// A product name never breaks before its dash (W-SITE-BUILD).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keepNames, nameLines, namesOf } from './lib/site-build/names.mjs';
import { placed } from './lib/site-build/pages/product.mjs';
import { clientTextFaults } from './lib/owner-terms-gate.mjs';
import { termFaults } from './lib/website-build-maker.mjs';
import { APP_PENDING, withPendingMark }
  from './lib/site-build/pages/needs.mjs';

const NAME = 'MubinFlow - Insurance Brokers';
const held = (words) => '<span class="nm" dir="ltr"><span>MubinFlow -'
  + `</span> <span>${words}</span></span>`;
const KEPT = held('Insurance Brokers');

// one box that moves whole; its two parts break only at the dash
test('a name is held as the brand with its dash, then its words', () => {
  assert.equal(nameLines(NAME), `<span dir="ltr">${KEPT}</span>`);
  assert.equal(nameLines('MubinFlow - Marketing'),
    `<span dir="ltr">${held('Marketing')}</span>`);
  assert.equal(nameLines('MubinFlow'), 'MubinFlow');
  assert.match(keepNames('<p>أ - ب</p>', ['أ - ب']), /class="nm"><span>/);
});

test('a question is left whole: its summary is a flex row', () => {
  const html = `<summary>${NAME}?</summary>`;
  assert.equal(keepNames(html, [NAME]), html);
});

test('running text holds the whole name; tags stay', () => {
  const html = `<title>${NAME}</title><img alt="${NAME}">`
    + `<a>Book a ${NAME} demo</a><select><option>${NAME}</option></select>`;
  const out = keepNames(html, [NAME]);
  assert.equal(out, html.replace(`Book a ${NAME}`, `Book a ${KEPT}`));
});

test('names come from the signed copy, both languages', () => {
  const copy = { body: { firstScreen: { products: [NAME] } } };
  const first = { groups: [{ product: { en: 'A - B', ar: 'ا - ب' } }] };
  assert.deepEqual(namesOf(copy, first), [NAME, 'A - B', 'ا - ب']);
});

test('a window opens on a capture even when the sections take all', () => {
  const sections = ['calendar', 'concepts']
    .map((t) => [{ k: 'h2', t }, { k: 'p', t }]);
  const at = placed({ window: true, screens: ['calendar', 'concepts'] },
    sections);
  assert.deepEqual(at.opening, ['calendar']);
});

// the held title is still one name to the brand rule (4sv)
test('the brand rule reads a held title as one name', () => {
  for (const name of [NAME, 'MubinFlow - Marketing']) {
    const page = `<p class="st-name">${nameLines(name)}</p>`;
    assert.deepEqual(termFaults(page, [], true), [], name);
    assert.deepEqual(clientTextFaults(page, 'page-text', [], true), [], name);
  }
  assert.notDeepEqual(termFaults('<p>MubinFlow&nbsp;-<br></p>', [], true),
    []);
  assert.notDeepEqual(termFaults('<p>MubinFlow -<br>Marketing</p><p>'
    + 'Mubin Flow</p>', [], true), []);
});

// a product page's closing already is the place the button lands on
test('the waiting app button gets one place to land, never two', () => {
  const main = (inner) => `<main><a href="${APP_PENDING}">Start</a>${inner}`
    + '</main>';
  const ids = (html) => html.split(`id="${APP_PENDING.slice(1)}"`).length - 1;
  assert.equal(ids(withPendingMark(main(''))), 1);
  assert.equal(ids(withPendingMark(main(
    `<section id="${APP_PENDING.slice(1)}"></section>`))), 1);
});
