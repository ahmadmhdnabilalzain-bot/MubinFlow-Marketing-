// LEDGER 4xs: every concept carries every item the signed brief lists,
// for every client and every service. A priority sets emphasis, never
// scope; distinctness comes from angle, look and structure.
import test from 'node:test';
import assert from 'node:assert/strict';
import { briefItemsOf, coverageFaults } from './lib/brief-coverage.mjs';

const items = ['SEO audit', 'Content calendar', 'Paid social', 'Email'];
const concept = (change = {}) => ({ id: 'c1',
  headline: 'Four services, one plan.',
  centralIdea: 'SEO audit, content calendar, paid social and email.',
  message: 'All four.', heroTreatment: 'Hero: SEO audit, Content calendar, '
    + 'Paid social, Email in one row.', shows: 'Proof: results by service.',
  productAndWork: '', layout: ['Header', 'Hero', 'Services'],
  pagePicture: { prompt: 'The four services in a row.' }, ...change });

test('a concept that carries every item stands', () => {
  assert.deepEqual(coverageFaults(concept(), items), []);
});

test('a concept that leaves an item out is refused (a non-site brief)',
() => {
  const f = coverageFaults(concept({ heroTreatment: 'SEO audit and '
    + 'Content calendar.', centralIdea: 'Search and content.',
  headline: 'Search first.', message: '', shows: '',
  pagePicture: { prompt: 'Two things.' } }), items);
  assert.match(f.join(' '), /Paid social/);
  assert.match(f.join(' '), /Email/);
});

test('the first screen carries every item or says how many more', () => {
  const lone = concept({ heroTreatment: 'Hero with SEO audit.',
    layout: ['Header', 'Hero', 'Sections: Content calendar, Paid social, '
      + 'Email'], pagePicture: { prompt: 'A hero.' }, shows: '' });
  assert.match(coverageFaults(lone, items).join(' '), /first screen/);
  const more = concept({ heroTreatment: 'Hero with SEO audit and +3 more '
    + 'services.', layout: ['Header', 'Hero', 'Sections: Content '
    + 'calendar, Paid social, Email'] });
  assert.deepEqual(coverageFaults(more, items), []);
});

test('brief items come from the order: listed, or the suite record', () => {
  assert.deepEqual(briefItemsOf({ briefItems: ['A', 'B'] }), ['A', 'B']);
  assert.deepEqual(briefItemsOf({}, { live: ['X - One'], next: [],
    coming: ['X - Two'] }), ['X - One', 'X - Two']);
  assert.deepEqual(briefItemsOf({}), []);
});

test('no items listed: nothing to check', () => {
  assert.deepEqual(coverageFaults(concept(), []), []);
});
