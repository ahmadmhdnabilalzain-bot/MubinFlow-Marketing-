import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { buildPass2 } from './loudnorm-pass2.mjs';

const measure = { input_i: '-20', input_tp: '-9', input_lra: '5',
  input_thresh: '-30', target_offset: '0.1' };

test('a file name with spaces or shell signs stays one word', () => {
  const files = { in: "my clip $(id); 'x'.mp4", out: 'out file.mp4' };
  const { command } = buildPass2(measure, {}, files);
  const words = execFileSync('sh', ['-c',
    `for a in ${command.slice('ffmpeg '.length)}; do echo "$a"; done`],
  { encoding: 'utf8' }).trim().split('\n');
  assert.equal(words[1], files.in);
  assert.equal(words.at(-1), files.out);
});
