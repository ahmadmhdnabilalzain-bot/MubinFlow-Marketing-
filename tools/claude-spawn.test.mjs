// A system prompt longer than the operating system lets one argument be
// goes to the command in a file, so the call is never lost to E2BIG. The
// binary here is a fake one: no paid call.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ARG_LIMIT, fileArgs, spawnClaude } from './lib/claude-spawn.mjs';

const BIG = 'x'.repeat(400_000);

/** A fake `claude` first on the PATH: it reports the system prompt it
 * was handed (by argument or by file) and the arguments it saw. */
function fakeBin() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fake-claude-'));
  const f = path.join(dir, 'claude');
  fs.writeFileSync(f, '#!/usr/bin/env node\n'
    + 'const fs = require("node:fs");\n'
    + 'const a = process.argv.slice(2);\n'
    + 'const at = (k) => a.indexOf(k);\n'
    + 'let n = 0; let via = "none";\n'
    + 'if (at("--system-prompt-file") >= 0) { via = "file"; '
    + 'n = fs.readFileSync(a[at("--system-prompt-file") + 1], "utf8")'
    + '.length; }\n'
    + 'else if (at("--system-prompt") >= 0) { via = "arg"; '
    + 'n = a[at("--system-prompt") + 1].length; }\n'
    + 'console.log(JSON.stringify({ via, n, args: a.length }));\n');
  fs.chmodSync(f, 0o755);
  return dir;
}

const run = (args) => new Promise((resolve, reject) => {
  const bin = fakeBin();
  const was = process.env.PATH;
  process.env.PATH = `${bin}:${was}`;
  const p = spawnClaude(args);
  process.env.PATH = was;
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  p.on('error', reject);
  p.on('close', () => resolve(JSON.parse(out)));
});

test('a prompt over the argument limit reaches the command in a file',
  async () => {
    const r = await run(['-p', '--model', 'claude-sonnet-5-6',
      '--system-prompt', BIG]);
    assert.deepEqual({ via: r.via, n: r.n }, { via: 'file', n: 400_000 });
  });

test('a small prompt stays an argument', async () => {
  const r = await run(['-p', '--model', 'claude-sonnet-5-6',
    '--system-prompt', 'short']);
  assert.deepEqual({ via: r.via, n: r.n }, { via: 'arg', n: 5 });
});

test('fileArgs moves both flags, keeps the rest, names the files', () => {
  const o = fileArgs(['-p', '--append-system-prompt', BIG, '--model', 'm',
    '--system-prompt', 'ok']);
  assert.deepEqual(o.args.slice(0, 2), ['-p', '--append-system-prompt-file']);
  assert.equal(fs.readFileSync(o.args[2], 'utf8').length, 400_000);
  assert.deepEqual(o.args.slice(3), ['--model', 'm', '--system-prompt',
    'ok']);
  assert.equal(o.files.length, 1);
  assert.ok(BIG.length > ARG_LIMIT);
  fs.rmSync(path.dirname(o.files[0]), { recursive: true });
});

test('the file is removed once the call ends', async () => {
  const seen = [];
  const fake = (cmd, args) => {
    seen.push(args[args.indexOf('--system-prompt-file') + 1]);
    return { on: (e, f) => { if (e === 'close') setImmediate(f); } };
  };
  spawnClaude(['-p', '--model', 'claude-sonnet-5-6',
    '--system-prompt', BIG], {}, fake);
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(seen[0] && !fs.existsSync(seen[0]));
});
