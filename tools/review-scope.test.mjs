// 4xx: the reviewer of a later round judges only the fields that
// changed since the review it last read.
import test from 'node:test';
import assert from 'node:assert/strict';
import { changedPaths } from './lib/make-concept-reviews.mjs';
import { reviewTask } from './lib/make-concept.mjs';

const body = (h3, h4, order = [3, 4]) => ({ landingConcepts: order.map(
  (n) => ({ id: `c${n}`, status: 'approved', headline: n === 3 ? h3 : h4,
    sections: [{ title: 'a' }, { title: 'b' }] })) });

test('4xx: changedPaths names each changed field by concept id', () => {
  const before = body('One', 'Two');
  const after = body('One', 'Three', [4, 3]);
  after.landingConcepts[1].sections[1].title = 'c';
  assert.deepEqual(changedPaths(before, after), [
    'landingConcepts.c3.sections.1.title', 'landingConcepts.c4.headline']);
  assert.deepEqual(changedPaths(before, before), []);
  const gone = { landingConcepts: before.landingConcepts.slice(0, 1) };
  assert.deepEqual(changedPaths(before, gone), ['landingConcepts.c4']);
});

test('4xx: a later review is told the changed fields only', () => {
  const t = reviewTask(body('a', 'b'), undefined, undefined, '', '',
    ['Review 1 text'], ['landingConcepts.c3.headline']);
  assert.match(t, /Only these fields changed since your last review: land/);
  assert.match(t, /landingConcepts\.c3\.headline\. Judge them/);
  assert.match(t, /Raise nothing new on a field that did not change/);
});

test('4xx: a first review is told none', () => {
  const t = reviewTask(body('a', 'b'), undefined, undefined, '', '', [],
    ['landingConcepts.c3.headline']);
  assert.doesNotMatch(t, /Only these fields changed/);
  const later = reviewTask(body('a', 'b'), undefined, undefined, '', '',
    ['x'], []);
  assert.doesNotMatch(later, /Only these fields changed/);
});
