import { test } from 'node:test';
import assert from 'node:assert/strict';
import { key, groups } from './search-key.mjs';

test('spelling variants of one word share a key', () => {
  assert.equal(key('الإمارات'), key('الامارات'));
  assert.equal(key('مُحَمَّد'), key('محمد'));
  assert.equal(key('مدرسة'), key('مدرسه'));
  assert.equal(key('رقم ٢٥٠'), 'رقم 250');
  const g = groups(['أبوظبي', 'ابوظبي', 'دبي']);
  assert.equal(g.length, 1);
  assert.equal(g[0].forms.length, 2);
});

test('edge: presentation form, Persian letters, ال only on request', () => {
  assert.equal(key('ﻻ'), 'لا');
  assert.equal(key('کی'), 'كي');
  assert.equal(key('الشارقة'), 'الشارقه');
  assert.equal(key('الشارقة', { article: true }), 'شارقه');
  assert.equal(key('مسؤول', { hamza: true }), 'مسوول');
  assert.equal(key('مسؤول'), 'مسؤول');
  assert.equal(key('عبد الله', { compact: true }), key('عبدالله'));
  assert.notEqual(key('أبو ظبي'), key('أبوظبي'));
  assert.equal(key(''), '');
  assert.equal(key('ء'), 'ء');
});
