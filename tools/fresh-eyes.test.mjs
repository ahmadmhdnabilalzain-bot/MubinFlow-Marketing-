// LEDGER 4xt: a concept must read as the client's real business at
// first glance. A reader that has not seen the brief reads each
// concept's first-screen description and must name the client's sector
// and offer; if it cannot, the concept goes back. Sector patterns: a
// concept names the sector pattern it builds on, from the order's list.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  freshAnswers, freshFaults, freshTask, firstScreenOf, patternFaults,
} from './lib/fresh-eyes.mjs';

const expect = { sector: ['software', 'technology'],
  offer: ['system', 'platform', 'products'] };
const c = (id, change = {}) => ({ id, headline: 'One platform.',
  message: 'A system for every sector.', heroTreatment: 'Eight product '
    + 'cards.', layout: ['Header', 'Hero', 'Products'], leadBelief: 'SECRET',
  pagePicture: { prompt: 'x' }, ...change });

test('the reader gets the first screen and nothing of the brief', () => {
  const t = freshTask([c('a'), c('b')]);
  assert.match(t, /One platform\./);
  assert.match(t, /Eight product cards\./);
  assert.doesNotMatch(t, /SECRET/);
  assert.doesNotMatch(firstScreenOf(c('a')), /SECRET/);
});

test('an answer that names the sector and the offer stands', () => {
  const ans = freshAnswers('{"a":{"sector":"Software company",'
    + '"offer":"business systems"}}');
  assert.deepEqual(freshFaults(ans, [c('a')], expect), []);
});

test('a reader that names another sector sends the concept back', () => {
  const ans = freshAnswers('{"a":{"sector":"Construction company",'
    + '"offer":"building works"}}');
  const f = freshFaults(ans, [c('a')], expect);
  assert.match(f.join(' '), /concept a/);
  assert.match(f.join(' '), /Construction company/);
});

test('no answer for a concept is a fault; bad JSON is refused', () => {
  assert.match(freshFaults({}, [c('a')], expect).join(' '), /no answer/);
  assert.throws(() => freshAnswers('not json'), /JSON/);
});

test('a concept names a sector pattern from the order\'s list', () => {
  const names = ['suite-first', 'sector-switcher'];
  assert.deepEqual(patternFaults(c('a', { sectorPattern: 'suite-first' }),
    names), []);
  assert.match(patternFaults(c('a'), names).join(' '), /names no/);
  assert.match(patternFaults(c('a', { sectorPattern: 'orbit' }), names)
    .join(' '), /not one of/);
  assert.deepEqual(patternFaults(c('a'), []), []);
});
