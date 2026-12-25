import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pluralCategory, render, checkSpec, checkBdi }
  from './merge-check.mjs';

const POINTS = { noun: 'points', forms: {
  zero: 'لا نقاط', one: 'نقطة واحدة', two: 'نقطتان',
  few: '{n} نقاط', many: '{n} نقطة', other: '{n} نقطة' } };

test('plural categories follow the Arabic rule', () => {
  const got = [0, 1, 2, 3, 10, 11, 99, 100, 102, 103, 111, 200]
    .map(pluralCategory);
  assert.deepEqual(got, ['zero', 'one', 'two', 'few', 'few', 'many',
    'many', 'other', 'other', 'few', 'many', 'other']);
});

test('edge: a fraction or negative falls to other', () => {
  assert.equal(pluralCategory(2.5), 'other');
  assert.equal(pluralCategory(-1), 'other');
});

test('a full spec passes and renders the counts', () => {
  const spec = { counted: [POINTS], fields: [{ name: 'first_name',
    fallback: 'عميلنا العزيز',
    gender: { f: 'اطلبي', m: 'اطلب', neutral: 'يمكنكم الطلب' } }] };
  assert.equal(checkSpec(spec).ok, true);
  assert.equal(render(POINTS, 11), '11 نقطة');
  assert.equal(render(POINTS, 4), '4 نقاط');
});

test('edge: missing forms, gender and fallback are all named', () => {
  const bad = { counted: [{ noun: 'points', forms: { one: 'x' } }],
    fields: [{ name: 'n', gender: { f: 'a' } }] };
  const ids = checkSpec(bad).issues.map((i) => i.id);
  assert.ok(ids.includes('plural'));
  assert.ok(ids.includes('gender'));
  assert.ok(ids.includes('fallback'));
});

test('bdi: bare token in Arabic fails, wrapped passes', () => {
  assert.equal(checkBdi('<p>مرحبا {{first_name}}،</p>').ok, false);
  assert.equal(
    checkBdi('<p>مرحبا <bdi>{{first_name}}</bdi>،</p>').ok, true);
});

test('edge: an English line with a bare token is not flagged', () => {
  assert.equal(checkBdi('<p>Hello {{first_name}},</p>').ok, true);
});
