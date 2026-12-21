// LEDGER 4qm: the first-screen copy of our own site's concepts is held
// to the copy gate at the point a concept document is checked.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conceptCopyProblems } from './lib/concept-copy.mjs';
import { docProblems } from './lib/make-concept.mjs';

const MSG = 'One platform that runs sales, service and operations for '
  + 'every sector, in one place.';
const doc = (headline, message = MSG) => ({ landingConcepts: [
  { id: 'c1', status: 'approved', headline, message },
  { id: 'c2', status: 'rejected', headline: 'Quiet by design.',
    message: 'x' }] });

test('4qm: a headline that is no offer fails the own-site concept', () => {
  const out = conceptCopyProblems(doc('Quiet by design.'), 'agency-only');
  assert.ok(out.length > 0 && out.every((f) => /\(4qm\)/.test(f)), out);
  assert.match(out[0], /concept c1/);
});

test('4qm: a leading software headline and lead pass', () => {
  assert.deepEqual(conceptCopyProblems(doc(
    'Software for UAE businesses'), 'agency-only'), []);
});

test('4qm: only approved concepts of our own site are held to it', () => {
  assert.deepEqual(conceptCopyProblems(doc('Quiet by design.'), 'client'),
    []);
  const rejectedOnly = { landingConcepts: [doc('x').landingConcepts[1]] };
  assert.deepEqual(conceptCopyProblems(rejectedOnly, 'agency-only'), []);
});

test('4qm: the document check reports it for the agency-only job', () => {
  const order = { job: 'agency-only', signed: [] };
  const bad = docProblems(doc('Approved.'), order, undefined)
    .filter((p) => /4qm/.test(p));
  assert.ok(bad.length > 0);
  const good = docProblems(doc('Software for UAE businesses'), order,
    undefined).filter((p) => /4qm/.test(p));
  assert.deepEqual(good, []);
});
