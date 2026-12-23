// visual-flow.mjs is split by command into tools/lib (files stay under
// about 300 lines); every command is still reached through `main`.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { runCommand } from './lib/visual-flow-commands.mjs';

const lines = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8')
  .split('\n').length;

test('the flow and its command files are each under 300 lines', () => {
  const files = ['./visual-flow.mjs', ...fs.readdirSync(new URL('./lib/',
    import.meta.url)).filter((f) => /^visual-flow-(args|commands|send)\./
    .test(f)).map((f) => `./lib/${f}`)];
  assert.equal(files.length, 4);
  for (const f of files) assert.ok(lines(f) <= 300, `${f}: ${lines(f)}`);
});

test('a command that does not exist says how to call the tool', async () => {
  for (const cmd of ['no-such', 'constructor']) {
    await assert.rejects(runCommand(cmd, 'x.json', undefined, {}, {}),
      /usage: visual-flow\.mjs/);
  }
});
