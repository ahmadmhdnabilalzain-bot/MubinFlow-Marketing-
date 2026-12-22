// A product name never breaks before its dash (W-SITE-BUILD).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keepNames, nameLines, namesOf } from './lib/site-build/names.mjs';
import { placed } from './lib/site-build/pages/product.mjs';

const NAME = 'MubinFlow - Insurance Brokers';
const KEPT = 'MubinFlow&nbsp;- Insurance&nbsp;Brokers';

test('a title sets the name on two lines, the dash on the first', () => {
  assert.equal(nameLines(NAME),
    '<span dir="ltr">MubinFlow&nbsp;-<br>Insurance&nbsp;Brokers</span>');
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

test('a window opens on a capture even when the sections take all', () => {
  const sections = ['calendar', 'concepts']
    .map((t) => [{ k: 'h2', t }, { k: 'p', t }]);
  const at = placed({ window: true, screens: ['calendar', 'concepts'] },
    sections);
  assert.deepEqual(at.opening, ['calendar']);
});
