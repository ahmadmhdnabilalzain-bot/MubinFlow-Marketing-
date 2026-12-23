// Rule 5ai in the pool: a line that teaches a delivery rate outside
// its class must not come back. A rate a camera records at, a probe
// fact or a measured experiment is not a delivery rule.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { test } from 'node:test';

const BAD = [
  [/\bon twos\b|\btwos shots\b/i, 'animating on twos'],
  [/fps=(8|10|12|15),/, 'a loop command under 30 frames a second'],
  [/\b1[0-5] to 1[5-9] ?fps\b|8 to 12 frames per second/i,
    'a loop rule under 30'],
  [/constant 25 fps for [^.]*social|25 fps for\s+UAE broadcast, 30/i,
    '25 as the default for films'],
  [/-framerate 12\b.*-r 24/, 'doubling frames'],
  [/film or brand-story look, 30 fps for social\s+and screen/i,
    '24 for graphic motion'],
];
const files = execFileSync('git', ['ls-files', 'skills'],
  { encoding: 'utf8' }).split('\n').filter((f) => f.endsWith('.md')
  && !/sources\.md$/.test(f));

const found = (text) => BAD.filter(([re]) => re.test(text))
  .map(([, why]) => why);

test('no pack line teaches a rate outside its class', () => {
  const hits = files.flatMap((f) => found(fs.readFileSync(f, 'utf8'))
    .map((why) => `${f}: ${why}`));
  assert.deepEqual(hits, []);
});

test('the scan catches each planted line', () => {
  for (const line of ['Animate on twos.', '"fps=12,scale=480"',
    'Rule: 10 to 15 fps', 'constant 25 fps for UAE social films',
    '-framerate 12 -i %05d.png -r 24']) {
    assert.ok(found(line).length, line);
  }
});
