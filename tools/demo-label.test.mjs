// A card never shows a demo label for an order that holds no demo data:
// the writers' words lose it, and the rest of the sentence stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sealCardLines } from './lib/concept-expand.mjs';
import { cardsForOrder, withoutDemoLabel, withCardWords }
  from './lib/concept-card-lines.mjs';

const LABEL = 'Example: demo with fictional data';

test('the label goes, the sentence around it stays', () => {
  for (const [was, is] of [
    [`The phone screen sits by the headline, with the label "${LABEL}" `
      + 'beside it.', 'The phone screen sits by the headline.'],
    [`A wide counter. The label ${LABEL} beside demo screens.`,
      'A wide counter.'],
    [`The screen (${LABEL}) fills the right half.`,
      'The screen fills the right half.'],
    [`${LABEL}. Warm light on bread.`, 'Warm light on bread.'],
    ['A small demo data tag under the screen. Bread on linen.',
      'Bread on linen.'],
    ['Bread on linen; the kitchen demonstrates its craft.',
      'Bread on linen; the kitchen demonstrates its craft.'],
  ]) assert.equal(withoutDemoLabel(was), is, was);
});

test('a hero keeps the label only for an order with demo data', () => {
  const hero = `Bread in front. ${LABEL}.`;
  assert.equal(withCardWords(hero, { demo: false }), 'Bread in front.');
  assert.match(withCardWords(hero, { demo: true }), /fictional data/);
});

test('the expanded concept of an order with no demo data shows none', () => {
  const body = { landingConcepts: [{ heroTreatment: `Bread. ${LABEL}.`,
    lookAndFeel: `Linen. A "${LABEL}" tag.`,
    layout: ['Header: wordmark', `First screen: bread, ${LABEL}`] }] };
  sealCardLines({ records: [] }, body);
  assert.doesNotMatch(JSON.stringify(body), /demo|fictional/i);
});

test('the cards a client is shown carry none either', () => {
  const [card] = cardsForOrder({ records: [] }, [{ id: 'card-b-1',
    idea: 'Morning: warm bread.', firstScreen: `Bread. ${LABEL}.` }]);
  assert.deepEqual(card, { id: 'card-b-1', idea: 'Morning: warm bread.',
    firstScreen: 'Bread.' });
});
