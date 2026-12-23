// A step taken inside a command does not clear the command's own failure.
import test from 'node:test';
import assert from 'node:assert/strict';
import { refusedBy } from './lib/flow-step.mjs';

test('an earlier failure of the command still stands after a step', async () => {
  const was = process.exitCode;
  process.exitCode = 1;
  await refusedBy({ main: async () => { process.exitCode = 2; } }, []);
  const after = process.exitCode;
  process.exitCode = was;
  assert.equal(after, 1);
});
