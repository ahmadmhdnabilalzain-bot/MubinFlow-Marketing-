import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scan } from './translated-tells.mjs';

test('finds an intensifier and a purpose clause with line numbers', () => {
  const r = scan('نحن متحمسون جداً لافتتاح فرعنا\nمن أجل جعل صباحك أجمل');
  assert.deepEqual(r.hits.map((h) => [h.id, h.lineNo]),
    [['intensifier', 1], ['purpose', 2]]);
});

test('natural line scores zero; empty text does not divide by zero', () => {
  assert.equal(scan('زوروا فرعنا الجديد').count, 0);
  assert.equal(scan('').per100, 0);
});

test('rate is per 100 words', () => {
  const r = scan('قم بحجز موعدك اليوم ' + 'كلمة '.repeat(16));
  assert.equal(r.words, 20);
  assert.equal(r.per100, 5);
});
