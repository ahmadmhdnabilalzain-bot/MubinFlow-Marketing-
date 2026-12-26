// The business read's ask names every field of the read (4jz): the
// shape is in the step's own words, not on a page nobody opens.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTodo } from './lib/make-text.mjs';

const FIELDS = ['Category', 'What is sold', 'To whom',
  'Revenue event and decision time', 'leaders present themselves',
  'What the work must make true', 'What would look wrong', 'Open fields'];

test('the business read ask names its fields', () => {
  const ask = makeTodo('business-read');
  assert.equal(FIELDS.filter((f) => ask.includes(f)).length, FIELDS.length);
  assert.match(ask, /Not known:/);
});
