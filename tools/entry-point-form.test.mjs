// "Am I the program that was started?" is answered by comparing file
// addresses. A path glued to `file://`, or an address's `pathname` set
// against a path, is never equal in a folder with a space: the program
// then does nothing and says nothing.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

const root = path.resolve(import.meta.dirname, '..');
const OLD = [
  /import\.meta\.url\s*[!=]==\s*`file:\/\//,
  /['"]file:\/\/['"]\s*\+\s*process\.argv/,
  /process\.argv\[1\]\)?\s*[!=]==\s*(path\.resolve\(\s*)?new URL\(import/,
  /[!=]==\s*new URL\(import\.meta\.url\)\.pathname/,
  /[!=]==\s*path\.resolve\(new URL\(import\.meta\.url\)\.pathname\)/,
  /import\.meta\.url\.endsWith\(process\.argv\[1\]\)/,
];
const found = (text) => OLD.some((r) => r.test(text));
const files = (dir) => fs.readdirSync(path.join(root, dir),
  { recursive: true }).map((f) => `${dir}/${f}`)
  .filter((f) => /\.(mjs|js|ts)$/.test(f) && !f.includes('node_modules')
    && !f.endsWith('entry-point-form.test.mjs'));

test('no file of tools/ or skills/ uses a form that fails on a space', () => {
  const bad = [...files('tools'), ...files('skills')].filter((f) => found(
    fs.readFileSync(path.join(root, f), 'utf8')));
  assert.deepEqual(bad, []);
});

test('each old form is seen, the file address form is not', () => {
  for (const old of ['import.meta.url === `file://${process.argv[1]}`',
    "import.meta.url === 'file://' + process.argv[1]",
    'process.argv[1] === new URL(import.meta.url).pathname',
    'import.meta.url.endsWith(process.argv[1])']) {
    assert.ok(found(old), old);
  }
  assert.ok(!found("import.meta.url === pathToFileURL(process.argv[1]).href"));
});

test('a tool started from a folder with a space still runs', () => {
  const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ep-')),
    'a folder');
  fs.mkdirSync(dir);
  const tool = path.join(dir, 'gateway-token.mjs');
  fs.copyFileSync(path.join(root, 'tools/gateway-token.mjs'), tool);
  const env = { ...process.env, HOME: dir, CLOUDFLARE_API_TOKEN: '' };
  const out = execFileSync(process.execPath, [tool, 'create', '--local'],
    { env, encoding: 'utf8' });
  assert.match(out, /TOKEN_SHA256=[0-9a-f]{64}/);
});
