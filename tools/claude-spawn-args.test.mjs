// An over-long system prompt reaches the CLI by file, never as one
// argument (E2BIG).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ARG_LIMIT, fileArgs } from './lib/claude-spawn.mjs';

const drop = (files) => {
  for (const f of files) fs.rmSync(path.dirname(f), { recursive: true });
};

test('a prompt over the limit goes by file, whole', () => {
  const big = 'x'.repeat(ARG_LIMIT + 1);
  const { args, files } = fileArgs(['-p', '--system-prompt', big]);
  assert.equal(args[1], '--system-prompt-file');
  assert.equal(fs.readFileSync(files[0], 'utf8'), big);
  assert.ok(args.every((x) => x.length < 1000));
  drop(files);
});

test('a short prompt stays an argument', () => {
  const { args, files } = fileArgs(['--system-prompt', 'short']);
  assert.deepEqual(args, ['--system-prompt', 'short']);
  drop(files);
});
