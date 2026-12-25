import test from 'node:test';
import assert from 'node:assert/strict';
import { contrast, letter, glance, similar, nice, skeleton, run }
  from './mark-checks.mjs';

test('contrast: black on white is 21 and navy on white passes text', () => {
  assert.equal(contrast('#000000', '#ffffff').ratio, 21);
  const r = contrast('#0b3d5c', '#ffffff');
  assert.equal(r.text, true);
  assert.equal(r.ratio, 11.44);
});

test('contrast: gold on white fails text, order does not matter', () => {
  const r = contrast('#e8b04a', '#ffffff');
  assert.equal(r.text, false);
  assert.equal(contrast('#ffffff', '#e8b04a').ratio, r.ratio);
  assert.throws(() => contrast('#fff', '#000'));
});

test('letter: 25 mm per 3 m near, 3 mm per metre on a billboard', () => {
  for (const use of ['shop', 'site', 'vehicle']) {
    assert.equal(letter(3, { use }).heightMm, 25);
  }
  assert.equal(letter(30, { use: 'billboard' }).heightMm, 90);
  assert.equal(letter(3).heightMm, 25);
  assert.equal(letter(10, { mmPerM: 2.8 }).heightMm, 28);
});

test('letter: Arabic is a fifth larger', () => {
  assert.equal(letter(3, { arabic: true }).heightMm, 30);
  assert.equal(run(['letter', '30', '--use', 'billboard', '--arabic'])
    .heightMm, 108);
});

test('letter: zero or negative distance is refused', () => {
  assert.throws(() => letter(0));
  assert.throws(() => letter(5, { mmPerM: -1 }));
  assert.throws(() => letter(5, { use: 'poster' }));
});

test('glance: 50 km/h for 3 s is 41.7 m, a standstill is 0', () => {
  assert.equal(glance(50).metres, 41.7);
  assert.equal(glance(0).metres, 0);
});

test('glance: a bad time is refused', () => {
  assert.throws(() => glance(60, 0));
});

test('similar: Qamar, Kamar and the Arabic share a skeleton', () => {
  assert.equal(skeleton('Qamar'), 'kmr');
  assert.equal(similar('Qamar', 'Kamar').distance, 0);
  assert.equal(similar('Qamar', 'قَمَر').verdict, 'same sound skeleton');
});

test('similar: Arabic dhal + heh is not read as the digraph dh', () => {
  assert.equal(skeleton('ذهب'), 'dhb');
  assert.equal(similar('Dhahab', 'ذهب').distance, 0);
  assert.equal(similar('Dhahab', 'Thahab').distance, 1);
});

test('similar: one letter apart is near; far apart is distinct', () => {
  assert.match(similar('Qamar', 'Kamal').verdict, /^near/);
  assert.equal(similar('Qamar', 'Najd').verdict, 'distinct');
  assert.throws(() => similar('Qamar', '123'));
});

test('nice: class 30 is coffee and bakery; 43 is services', () => {
  assert.match(nice('30').heading, /Coffee/);
  assert.equal(nice(43).kind, 'services');
  assert.deepEqual(nice('coffee').classes, [30, 43, 35]);
});

test('nice: class 46 and an unknown word are refused', () => {
  assert.throws(() => nice('46'));
  assert.throws(() => nice('zzzz'));
});

test('run: dispatch and unknown command', () => {
  assert.equal(run(['contrast', '#000000', '#ffffff']).ratio, 21);
  assert.equal(run(['letter', '10', '--mm-per-m', '5']).heightMm, 50);
  assert.throws(() => run(['bogus']));
});
