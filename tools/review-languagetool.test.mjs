// A LanguageTool out of memory must end, so the supervisor restarts it:
// Java otherwise stays up and answers nothing.
import test from 'node:test';
import assert from 'node:assert/strict';
import { javaArgs } from './lib/languagetool-server.mjs';

test('out of memory ends the server so it is started again', () => {
  assert.ok(javaArgs({ dir: '/x' }).includes('-XX:+ExitOnOutOfMemoryError'));
});
