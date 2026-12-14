import test from 'node:test';
import assert from 'node:assert/strict';
import { analyse, report } from './caption-digits.mjs';

const cue = (t) => `1\n00:00:01,000 --> 00:00:02,000\n${t}\n`;

test('mixed digit families fail', () => {
  const r = analyse(cue('سعر ١٢ و 20'));
  assert.ok(r.problems.some((p) => /digits/.test(p)));
});

test('one family, Arabic signs, timing commas ignored: pass', () => {
  const r = report('a.srt', cue('قهوة، شاي ٢٠٪ ؟'));
  assert.equal(r.ok, true);
  assert.match(r.text, /1 cues/);
});
