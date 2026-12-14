import { test } from 'node:test';
import assert from 'node:assert/strict';
import { strip, report } from './strip-marks.mjs';

test('strips short vowels, keeps madda and hamza letters', () => {
  assert.equal(strip('مُحَمَّد'), 'محمد');
  assert.equal(strip('آمِن'), 'آمن');
  assert.equal(strip('مَسْؤُول'), 'مسؤول');
});

test('NFC first: decomposed alef-madda is composed, not lost', () => {
  const decomposed = 'آمِن';
  assert.equal(strip(decomposed), 'آمن');
  assert.equal(report([decomposed])[0].letterChanged, false);
});

test('dagger alef only when asked; a mark-only strip reports count', () => {
  const w = '\u0647\u064e\u0670\u0630\u064e\u0627';
  assert.equal(strip(w), '\u0647\u0670\u0630\u0627');
  assert.equal(strip(w, { dagger: true }), '\u0647\u0630\u0627');
  assert.equal(report(['كَتَبَ'])[0].marksRemoved, 3);
});
