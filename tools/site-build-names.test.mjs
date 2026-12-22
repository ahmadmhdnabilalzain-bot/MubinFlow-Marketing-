// A product name never breaks before its dash (W-SITE-BUILD).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keepNames, nameLines, namesOf } from './lib/site-build/names.mjs';

const NAME = 'MubinFlow - Insurance Brokers';
const KEPT = 'MubinFlow&nbsp;- Insurance&nbsp;Brokers';

test('a title sets the name on two lines, the dash on the first', () => {
  assert.equal(nameLines(NAME), 'MubinFlow&nbsp;-<br>Insurance&nbsp;Brokers');
  assert.equal(nameLines('MubinFlow'), 'MubinFlow');
});

test('running text keeps the dash with the brand; tags stay', () => {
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
