import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { serve } from './lib/site-qa-serve.mjs';

const LEAD = fileURLToPath(new URL('./lead/', import.meta.url));
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'lead-'));
const MAP = 'org/ledger-map/a.json';
const rule = (n) => `- **${n}** rule ${n}\n`;
const SIDES = {
  base: { 'spend/d.jsonl': 'one\n', [MAP]: '[]\n', 'LEDGER.md': 'top\n',
    'org/ledger-scope.json': '{}\n', 'other.txt': 'base\n',
    'org/pool-ingests.json': '{"ingests":[]}' },
  ours: { 'spend/d.jsonl': 'one\ntwo\n', [MAP]: '[{"id":"4b"}]\n',
    'LEDGER.md': `top\n${rule('4b')}`,
    'org/ledger-scope.json': '{"rules":{"4b":1}}\n', 'other.txt': 'ours\n',
    'org/pool-ingests.json': '{"ingests":[{"n":1}]}' },
  theirs: { 'spend/d.jsonl': 'one\nthree\n', [MAP]: '[{"id":"4a"}]\n',
    'LEDGER.md': `top\n${rule('4a')}`,
    'org/ledger-scope.json': '{"rules":{"4a":2}}\n', 'other.txt': 'theirs\n',
    'org/pool-ingests.json': '{"ingests":[{"n":1},{"n":2}]}' },
};

// A repository stopped in the middle of a conflicted merge.
function conflicted() {
  const dir = tmp();
  const git = (...args) => execFileSync('git', ['-c', 'user.name=t', '-c',
    'user.email=t@t', '-c', 'commit.gpgsign=false', ...args],
  { cwd: dir, stdio: 'pipe' });
  const commit = (files) => {
    for (const [f, text] of Object.entries(files)) {
      fs.mkdirSync(path.join(dir, path.dirname(f)), { recursive: true });
      fs.writeFileSync(path.join(dir, f), text);
    }
    git('add', '-A');
    git('commit', '-qm', 'c');
  };
  git('init', '-qb', 'main');
  commit(SIDES.base);
  git('checkout', '-qb', 'theirs');
  commit(SIDES.theirs);
  git('checkout', '-q', 'main');
  commit(SIDES.ours);
  assert.throws(() => git('merge', 'theirs'));
  return dir;
}

const read = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');
const resolve = (dir, ...args) => execFileSync('python3',
  [path.join(LEAD, 'resolve.py'), ...args], { cwd: dir, encoding: 'utf8' });

test('resolve keeps both sides of the known files', () => {
  const dir = conflicted();
  const out = resolve(dir);
  assert.equal(read(dir, 'spend/d.jsonl'), 'one\ntwo\nthree\n');
  assert.deepEqual(JSON.parse(read(dir, MAP)), [{ id: '4a' }, { id: '4b' }]);
  assert.deepEqual(JSON.parse(read(dir, 'org/ledger-scope.json')),
    { rules: { '4b': 1, '4a': 2 } });
  assert.equal(read(dir, 'LEDGER.md'), `top\n${rule('4a')}${rule('4b')}`);
  assert.match(out, /left other\.txt/);
  assert.match(out, /left org\/pool-ingests\.json/);
});

test('resolve --ingests adds only the ingests we lack', () => {
  const dir = conflicted();
  resolve(dir, '--ingests');
  assert.deepEqual(JSON.parse(read(dir, 'org/pool-ingests.json')),
    { ingests: [{ n: 1 }, { n: 2 }] });
});

test('sheet lays pictures out in rows with a gap', () => {
  const code = 'import sys; sys.path.insert(0, sys.argv[1]); import sheet; '
    + 'print(sheet.sheet_size(5, 3, 100, 50), sheet.position(4, 3, 100, 50))';
  const out = execFileSync('python3', ['-B', '-c', code, LEAD],
    { encoding: 'utf8' });
  assert.equal(out.trim(), '(324, 116) (108, 58)');
});

// Sends the path as written; fetch would tidy the dots away first.
const status = (origin, at) => new Promise((done, fail) => {
  const { hostname, port } = new URL(origin);
  http.get({ hostname, port, path: at }, (res) => {
    res.resume();
    done(res.statusCode);
  }).on('error', fail);
});

test('the server of the site helpers stays inside its folder', async () => {
  const dir = tmp();
  const root = path.join(dir, 'site');
  fs.mkdirSync(root);
  fs.writeFileSync(path.join(root, 'index.html'), 'x');
  fs.writeFileSync(path.join(dir, 'private.txt'), 'x');
  const site = await serve(root);
  try {
    assert.match(site.origin, /^http:\/\/127\.0\.0\.1:/);
    assert.equal(await status(site.origin, '/'), 200);
    for (const at of ['/../private.txt', '/..%2fprivate.txt', '/%']) {
      assert.equal(await status(site.origin, at), 404, at);
    }
  } finally {
    await site.close();
  }
});
