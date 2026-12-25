// 4fn: the speed mode is never turned on. The one start of the Claude
// command line refuses it, so nothing is started.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnClaude } from './lib/claude-spawn.mjs';

const never = () => { throw new Error('started'); };

test('no 4fn: a session asked in fast mode is not started', () => {
  for (const args of [['-p', '--settings', '{"fastMode":true}'],
    ['-p', '--settings={"fastMode": true}'], ['-p', '/fast']]) {
    assert.throws(() => spawnClaude(args, {}, never), /4fn/);
  }
});

test('words about fasting in a prompt are not the mode', () => {
  assert.throws(() => spawnClaude(['-p', '--model', 'claude-sonnet-5-6',
    'plan our fast lunch menu'], {},
    never), /started/);
});
