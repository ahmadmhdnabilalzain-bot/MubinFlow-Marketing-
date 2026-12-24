// The captions of a film say the approved script; the transcription gives
// only the timing, and a word that differs is a finding.
import test from 'node:test';
import assert from 'node:assert/strict';
import { scriptWords } from './lib/captions-script.mjs';

const heard = (s) => s.split(' ').map((text, i) => ({ text, start: i,
  end: i + 0.5 }));

test('the words are the script\'s, the timing the voice\'s', () => {
  const got = scriptWords('Bread is out at seven.', heard(
    'Bread is out at eight.'));
  assert.deepEqual(got.words.map((w) => w.text),
    ['Bread', 'is', 'out', 'at', 'seven.']);
  assert.deepEqual(got.words.map((w) => w.start), [0, 1, 2, 3, 4]);
  assert.deepEqual(got.findings, [{ script: 'seven', heard: 'eight' }]);
});

test('a word not heard is timed between its neighbours', () => {
  const got = scriptWords('come by and see', heard('come by see'));
  assert.equal(got.words[2].text, 'and');
  assert.ok(got.words[2].start >= got.words[1].end);
  assert.ok(got.words[2].end <= got.words[3].start);
  assert.deepEqual(got.findings, [{ script: 'and', heard: '' }]);
});

test('a word heard and not written is a finding and is not shown', () => {
  const got = scriptWords('come see', heard('come and see'));
  assert.equal(got.words.length, 2);
  assert.deepEqual(got.findings, [{ script: '', heard: 'and' }]);
});

test('case, marks and Arabic vowel signs are not a difference', () => {
  assert.deepEqual(scriptWords('Hello, مَرْحَبًا!', heard('hello مرحبا'))
    .findings, []);
});

test('a number written as digits is the same word', () => {
  assert.deepEqual(scriptWords('at seven, not twelve', heard(
    'at 7 not 12')).findings, []);
  assert.equal(scriptWords('at seven', heard('at 8')).findings.length, 1);
});
