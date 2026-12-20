import test from 'node:test';
import assert from 'node:assert/strict';
import { count, shortcode } from './social-study-collect.mjs';
import { mime } from './social-study-read.mjs';
import { estimateGemini, tokens, STUDY, REEL } from
  './social-study-bakeoff.mjs';
import { parseArgs, checkTask, reportTask } from './social-study.mjs';

test('count reads K and M figures', () => {
  assert.equal(count('87.9K followers', 'followers'), 87900);
  assert.equal(count('1,004 posts', 'posts'), 1004);
  assert.equal(count('1.2M followers', 'followers'), 1200000);
  assert.equal(count('nothing here', 'followers'), null);
  assert.equal(count('32 likes', 'likes'), 32);
});

test('shortcode takes the post or reel code', () => {
  assert.equal(shortcode('https://www.instagram.com/p/Dg9fu7OJm-m/?x=1'),
    'Dg9fu7OJm-m');
  assert.equal(shortcode('https://www.instagram.com/reel/AbC_1/'), 'AbC_1');
  assert.equal(shortcode('https://www.instagram.com/someone/'), null);
});

test('mime knows pictures and films only', () => {
  assert.equal(mime('a.PNG'), 'image/png');
  assert.equal(mime('a.mp4'), 'video/mp4');
  assert.equal(mime('a.txt'), undefined);
});

test('parseArgs needs a handle and an output folder', () => {
  assert.deepEqual(parseArgs(['--ig', 'h', '--out', 'o']),
    { ig: 'h', out: 'o' });
  assert.throws(() => parseArgs(['--ig', 'h']), /needs/);
  assert.throws(() => parseArgs(['ig', 'h']), /bad argument/);
});

test('the cross-check task carries the note', () => {
  assert.match(checkTask('NEW YEAR 2024'), /NEW YEAR 2024/);
  assert.match(checkTask('x'), /no conflicts/);
});

test('the report task carries every part and the study headings', () => {
  const t = reportTask([{ title: 'Reel 1', text: 'abc' }]);
  assert.match(t, /--- Reel 1\nabc/);
  assert.match(t, /The bar we must beat/);
});

test('the tasks forbid invention and ask for exact text', () => {
  assert.match(STUDY, /Never invent/);
  assert.match(REEL, /quoted exactly/);
});

test('the Gemini estimate is small and grows with the answer', () => {
  const a = estimateGemini(2000, 'x'.repeat(3500));
  const b = estimateGemini(2000, 'x'.repeat(7000));
  assert.ok(a > 0 && a < 0.01 && b > a);
  assert.equal(tokens('abcdefg'), 2);
});
