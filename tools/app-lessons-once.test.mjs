// One comment counts a lesson once, however often it is read or says it.
import assert from 'node:assert/strict';
import test from 'node:test';
import { allLessons, fileLessons } from './lib/app-lessons.mjs';
import { memory } from './lib/comment-kit.mjs';

const RULE = 'Do say which buyer a piece speaks to.';
const LESSON = { rule: RULE, what: 'buyer not named', missed: 'brief',
  judge: 'stranger', ground: 'brief' };
const meta = (client, at = '2026-12-22T10:00:00Z') => ({ client, at,
  comment: 'who is this for?', terms: [], service: 'social' });
const counted = async (r) => (await allLessons(r)).map(
  (x) => x.lesson.repeats);

test('a reading that says the same lesson twice counts it once', async () => {
  const r = memory();
  await fileLessons(r, [LESSON, LESSON], meta('one'));
  assert.deepEqual(await counted(r), [0]);
  await fileLessons(r, [LESSON, { ...LESSON, rule: RULE.toUpperCase() }],
    meta('two'));
  assert.deepEqual(await counted(r), [1]);
});

test('the same comment read again counts nothing more', async () => {
  const r = memory();
  await fileLessons(r, [LESSON], meta('one'));
  await fileLessons(r, [LESSON], meta('one'));
  await fileLessons(r, [LESSON], meta('two'));
  await fileLessons(r, [LESSON], meta('two'));
  assert.deepEqual(await counted(r), [1]);
});

test('a later comment counts again', async () => {
  const r = memory();
  await fileLessons(r, [LESSON], meta('one'));
  await fileLessons(r, [LESSON], meta('one', '2026-12-23T10:00:00Z'));
  assert.deepEqual(await counted(r), [1]);
});
